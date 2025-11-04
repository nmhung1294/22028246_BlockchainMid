const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  // Parse command line arguments
  const args = process.argv.slice(2);
  let tokenId, toAddress;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--tokenId" && args[i + 1]) {
      tokenId = args[i + 1];
    }
    if (args[i] === "--to" && args[i + 1]) {
      toAddress = args[i + 1];
    }
  }

  if (!tokenId || !toAddress) {
    console.log("Usage: npx hardhat run scripts/transferNFT.js --network localhost -- --tokenId <id> --to <address>");
    console.log("Example: npx hardhat run scripts/transferNFT.js --network localhost -- --tokenId 1 --to 0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
    process.exit(1);
  }

  // Đọc địa chỉ contract từ file deployment
  const deploymentPath = path.join(__dirname, "..", "deployments", "localhost.json");
  if (!fs.existsSync(deploymentPath)) {
    console.error("Deployment file not found! Please run 'npm run deploy' first.");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  const nftAddress = deployment.CryptoNFT;
  
  if (!nftAddress) {
    console.error("CryptoNFT address not found in deployment file!");
    process.exit(1);
  }

  console.log("CryptoNFT Contract:", nftAddress);

  const [sender] = await hre.ethers.getSigners();
  console.log("Sender address:", sender.address);

  const CryptoNFT = await hre.ethers.getContractFactory("CryptoNFT");
  const nft = CryptoNFT.attach(nftAddress);

  // Kiểm tra ownership
  const owner = await nft.ownerOf(tokenId);
  console.log("\nToken ID:", tokenId);
  console.log("Current owner:", owner);
  console.log("Recipient:", toAddress);

  if (owner.toLowerCase() !== sender.address.toLowerCase()) {
    console.error("\n❌ Error: You don't own this NFT!");
    console.error("Owner:", owner);
    console.error("Your address:", sender.address);
    process.exit(1);
  }

  // Transfer NFT
  console.log("\nTransferring NFT...");
  const tx = await nft.transferNFT(sender.address, toAddress, tokenId);
  console.log("Transaction hash:", tx.hash);
  
  const receipt = await tx.wait();
  console.log("Transaction confirmed in block:", receipt.blockNumber);

  // Verify transfer
  const newOwner = await nft.ownerOf(tokenId);
  console.log("\n✓ NFT Transferred successfully!");
  console.log("New owner:", newOwner);

  // Show balances
  const senderBalance = await nft.balanceOf(sender.address);
  const recipientBalance = await nft.balanceOf(toAddress);
  console.log("\nBalances:");
  console.log("- Sender:", senderBalance.toString(), "NFTs");
  console.log("- Recipient:", recipientBalance.toString(), "NFTs");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
