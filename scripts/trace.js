const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

function getAddress() {
  const p = path.join(__dirname, "..", "deployments", "localhost.json");
  if (fs.existsSync(p)) {
    const j = JSON.parse(fs.readFileSync(p, "utf8"));
    return j.Crypto || "";
  }
  return "";
}

function parseArgs() {
  const args = process.argv.slice(2);
  let wallet = "";
  for (let i = 0; i < args.length; i++) {
    if ((args[i] === "--address" || args[i] === "-a") && i + 1 < args.length) {
      wallet = args[i + 1];
      i++;
    }
  }
  return wallet;
}

async function main() {
  const TOKEN_ADDRESS = getAddress();
  if (!TOKEN_ADDRESS) throw new Error("Token address not found. Deploy first.");

  const wallet = parseArgs();
  if (!wallet || !hre.ethers.isAddress?.(wallet)) {
    console.log("Usage: node scripts/trace.js --address <WALLET_ADDRESS>");
    return;
  }

  // Connect to localhost network explicitly
  const provider = new hre.ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const crypto = await hre.ethers.getContractAt("Crypto", TOKEN_ADDRESS, provider);
  const filter = crypto.filters.Transfer();
  const events = await crypto.queryFilter(filter, 0, "latest");

  console.log(`Tổng số event Transfer: ${events.length}`);
  
  // Debug: hiển thị tất cả events
  if (events.length > 0) {
    console.log("\nTất cả các event Transfer:");
    for (const e of events) {
      console.log(`  From: ${e.args.from}, To: ${e.args.to}, Tokens: ${e.args.tokens}`);
    }
    console.log("");
  }

  const history = events.filter(e =>
    e.args.from.toLowerCase() === wallet.toLowerCase() ||
    e.args.to.toLowerCase() === wallet.toLowerCase()
  );

  if (history.length === 0) {
    console.log(`Không có giao dịch nào liên quan đến ví ${wallet}`);
    return;
  }

  console.log(`Lịch sử chuyển token MHT của ví ${wallet} (gửi/nhận):`);
  for (const e of history) {
    console.log(`- Block: ${e.blockNumber} | Tx: ${e.transactionHash}`);
    console.log(`  Từ: ${e.args.from}`);
    console.log(`  Đến: ${e.args.to}`);
    console.log(`  Số lượng: ${e.args.tokens.toString()}`);
    console.log("-----------------------------------");
  }
}

main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
