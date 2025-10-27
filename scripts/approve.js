const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

function getAddress() {
  if (process.env.TOKEN_ADDRESS) return process.env.TOKEN_ADDRESS;
  const p = path.join(__dirname, "..", "deployments", "localhost.json");
  if (fs.existsSync(p)) {
    const j = JSON.parse(fs.readFileSync(p, "utf8"));
    return j.Crypto || "";
  }
  return "";
}

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { owner: 0, spender: "", amount: 0 };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--owner" && i + 1 < args.length) out.owner = args[++i];
    else if (a === "--spender" && i + 1 < args.length) out.spender = args[++i];
    else if (a === "--amount" && i + 1 < args.length) out.amount = args[++i];
  }
  // normalize types
  out.owner = typeof out.owner === "string" && /^\d+$/.test(out.owner) ? parseInt(out.owner, 10) : out.owner;
  out.amount = typeof out.amount === "string" ? parseInt(out.amount, 10) : out.amount;
  return out;
}

async function main() {
  const TOKEN_ADDRESS = getAddress();
  if (!TOKEN_ADDRESS) {
    throw new Error("Please set TOKEN_ADDRESS env var or deploy first.");
  }

  const signers = await hre.ethers.getSigners();
  const { owner, spender, amount } = parseArgs();

  const ownerSigner = typeof owner === "number" ? signers[owner] : signers[0];
  
  // Resolve spender address
  const spenderAddr = (function resolveSpender() {
    if (typeof spender === "string" && hre.ethers.isAddress?.(spender)) return spender;
    if (typeof spender === "string" && /^\d+$/.test(spender)) {
      const idx = parseInt(spender, 10);
      if (signers[idx]) return signers[idx].address;
    }
    return "";
  })();

  if (!spenderAddr) {
    throw new Error("Please provide valid --spender address or account index");
  }

  if (!amount || amount <= 0) {
    throw new Error("Please provide valid --amount > 0");
  }

  console.log("Token:", TOKEN_ADDRESS);
  console.log("Owner:", ownerSigner.address);
  console.log("Spender:", spenderAddr);
  console.log("Amount:", amount);

  const crypto = await hre.ethers.getContractAt("Crypto", TOKEN_ADDRESS);
  const cryptoFrom = crypto.connect(ownerSigner);

  // Check owner balance
  const balance = await crypto.balanceOf(ownerSigner.address);
  console.log("Owner balance:", balance.toString());

  if (balance < amount) {
    throw new Error("Insufficient balance to approve");
  }

  // Check current allowance
  const beforeAllowance = await crypto.allowance(ownerSigner.address, spenderAddr);
  console.log("Before allowance:", beforeAllowance.toString());

  // Approve
  const tx = await cryptoFrom.approve(spenderAddr, amount);
  await tx.wait();
  console.log("Approval tx:", tx.hash);

  // Check new allowance
  const afterAllowance = await crypto.allowance(ownerSigner.address, spenderAddr);
  console.log("After allowance:", afterAllowance.toString());
  console.log("✅ Approve successful!");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
