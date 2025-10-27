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

const TOKEN_ADDRESS = getAddress();

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { from: 0, to: 1, amount: 123 };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--from" && i + 1 < args.length) out.from = args[++i];
    else if (a === "--to" && i + 1 < args.length) out.to = args[++i];
    else if (a === "--amount" && i + 1 < args.length) out.amount = args[++i];
  }
  // normalize types
  out.from = typeof out.from === "string" && /^\d+$/.test(out.from) ? parseInt(out.from, 10) : out.from;
  out.amount = typeof out.amount === "string" ? parseInt(out.amount, 10) : out.amount;
  return out;
}

async function main() {
  if (!TOKEN_ADDRESS) {
    throw new Error("Please set TOKEN_ADDRESS env var to your deployed Crypto address.");
  }

  const signers = await hre.ethers.getSigners();
  const { from, to, amount } = parseArgs();

  const sender = typeof from === "number" ? signers[from] : signers[0];
  const receiverAddr = (function resolveTo() {
    if (typeof to === "string" && hre.ethers.isAddress?.(to)) return to;
    if (typeof to === "number" && signers[to]) return signers[to].address;
    if (typeof to === "string" && /^\d+$/.test(to)) {
      const idx = parseInt(to, 10);
      if (signers[idx]) return signers[idx].address;
    }
    return signers[1].address;
  })();

  console.log("Token:", TOKEN_ADDRESS);
  console.log("Sender:", sender.address);
  console.log("Receiver:", receiverAddr);
  console.log("Amount:", amount);

  const crypto = await hre.ethers.getContractAt("Crypto", TOKEN_ADDRESS);

  const beforeSender = await crypto.balanceOf(sender.address);
  const beforeReceiver = await crypto.balanceOf(receiverAddr);
  console.log("Before - sender:", beforeSender.toString(), "receiver:", beforeReceiver.toString());

  const cryptoFrom = crypto.connect(sender);
  const tx = await cryptoFrom.transfer(receiverAddr, amount);
  await tx.wait();

  const afterSender = await crypto.balanceOf(sender.address);
  const afterReceiver = await crypto.balanceOf(receiverAddr);
  console.log("After  - sender:", afterSender.toString(), "receiver:", afterReceiver.toString());
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
