const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

// Hàm parse arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const params = {
    spender: null,
    from: null,
    to: null,
    amount: null
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--spender" && i + 1 < args.length) {
      params.spender = args[i + 1];
      i++;
    } else if (args[i] === "--from" && i + 1 < args.length) {
      params.from = args[i + 1];
      i++;
    } else if (args[i] === "--to" && i + 1 < args.length) {
      params.to = args[i + 1];
      i++;
    } else if (args[i] === "--amount" && i + 1 < args.length) {
      params.amount = args[i + 1];
      i++;
    }
  }

  return params;
}

async function main() {
  const params = parseArgs();

  if (!params.spender || !params.from || !params.to || !params.amount) {
    console.log("❌ Thiếu tham số!");
    console.log("Sử dụng: npx hardhat run scripts/transferFrom.js --network localhost -- --spender <index hoặc address> --from <index hoặc address> --to <index hoặc address> --amount <số lượng>");
    console.log("Ví dụ: npx hardhat run scripts/transferFrom.js --network localhost -- --spender 1 --from 0 --to 2 --amount 50");
    process.exit(1);
  }

  // Đọc địa chỉ contract từ file deployments
  const deploymentsPath = path.join(__dirname, "..", "deployments", "localhost.json");
  if (!fs.existsSync(deploymentsPath)) {
    console.log("❌ Không tìm thấy file deployments/localhost.json");
    console.log("Vui lòng deploy contract trước!");
    process.exit(1);
  }

  const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf-8"));
  const TOKEN_ADDRESS = deployments.Crypto;

  console.log("📄 Token Contract:", TOKEN_ADDRESS);

  const signers = await hre.ethers.getSigners();

  // Resolve spender address
  let spenderSigner;
  if (params.spender.startsWith("0x")) {
    spenderSigner = await hre.ethers.getSigner(params.spender);
  } else {
    const index = parseInt(params.spender);
    if (isNaN(index) || index < 0 || index >= signers.length) {
      console.log(`❌ Index không hợp lệ: ${params.spender}`);
      process.exit(1);
    }
    spenderSigner = signers[index];
  }

  // Resolve from address
  let fromAddress;
  if (params.from.startsWith("0x")) {
    fromAddress = params.from;
  } else {
    const index = parseInt(params.from);
    if (isNaN(index) || index < 0 || index >= signers.length) {
      console.log(`❌ Index không hợp lệ: ${params.from}`);
      process.exit(1);
    }
    fromAddress = await signers[index].getAddress();
  }

  // Resolve to address
  let toAddress;
  if (params.to.startsWith("0x")) {
    toAddress = params.to;
  } else {
    const index = parseInt(params.to);
    if (isNaN(index) || index < 0 || index >= signers.length) {
      console.log(`❌ Index không hợp lệ: ${params.to}`);
      process.exit(1);
    }
    toAddress = await signers[index].getAddress();
  }

  const amount = BigInt(params.amount);
  const spenderAddress = await spenderSigner.getAddress();

  console.log(`\n💸 TransferFrom:`);
  console.log(`   Spender: ${spenderAddress}`);
  console.log(`   From: ${fromAddress}`);
  console.log(`   To: ${toAddress}`);
  console.log(`   Amount: ${amount.toString()} MHT\n`);

  // Kết nối contract với spender
  const Crypto = await hre.ethers.getContractFactory("Crypto");
  const contract = Crypto.attach(TOKEN_ADDRESS).connect(spenderSigner);

  // Kiểm tra allowance
  console.log("🔍 Kiểm tra allowance...");
  const allowance = await contract.allowance(fromAddress, spenderAddress);
  console.log(`   Allowance hiện tại: ${allowance.toString()} MHT`);

  if (allowance < amount) {
    console.log(`\n❌ Không đủ allowance!`);
    console.log(`   Cần: ${amount.toString()} MHT`);
    console.log(`   Có: ${allowance.toString()} MHT`);
    console.log(`\n💡 Gợi ý: Owner (${fromAddress}) cần approve cho Spender (${spenderAddress}) trước!`);
    process.exit(1);
  }

  // Kiểm tra balance của owner
  const balanceBefore = await contract.balanceOf(fromAddress);
  console.log(`   Balance của Owner: ${balanceBefore.toString()} MHT`);

  if (balanceBefore < amount) {
    console.log(`\n❌ Owner không đủ token!`);
    process.exit(1);
  }

  // Thực hiện transferFrom
  console.log("\n⏳ Đang thực hiện transferFrom...");
  const tx = await contract.transferFrom(fromAddress, toAddress, amount);
  console.log(`   Transaction hash: ${tx.hash}`);
  
  console.log("⏳ Đợi transaction được confirm...");
  await tx.wait();

  // Kiểm tra kết quả
  const balanceAfterFrom = await contract.balanceOf(fromAddress);
  const balanceAfterTo = await contract.balanceOf(toAddress);
  const allowanceAfter = await contract.allowance(fromAddress, spenderAddress);

  console.log("\n✅ TransferFrom thành công!");
  console.log(`   Balance Owner (${fromAddress}):`);
  console.log(`      Trước: ${balanceBefore.toString()} MHT`);
  console.log(`      Sau:  ${balanceAfterFrom.toString()} MHT`);
  console.log(`   Balance Recipient (${toAddress}): ${balanceAfterTo.toString()} MHT`);
  console.log(`   Allowance còn lại: ${allowanceAfter.toString()} MHT`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
