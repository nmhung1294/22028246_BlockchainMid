const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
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

  const [minter] = await hre.ethers.getSigners();
  console.log("Minter address:", minter.address);

  const CryptoNFT = await hre.ethers.getContractFactory("CryptoNFT");
  const nft = CryptoNFT.attach(nftAddress);

  // Lấy mint price
  const mintPrice = await nft.mintPrice();
  console.log("Mint price:", hre.ethers.formatEther(mintPrice), "ETH");

  // Mint NFT với metadata
  const tokenURI = "ipfs://QmExample123456789"; // Có thể thay bằng URI thật
  console.log("\nMinting NFT with URI:", tokenURI);
  
  const tx = await nft.mintNFT(minter.address, tokenURI, { value: mintPrice });
  console.log("Transaction hash:", tx.hash);
  
  const receipt = await tx.wait();
  console.log("Transaction confirmed in block:", receipt.blockNumber);

  // Lấy token ID từ event
  const event = receipt.logs.find(log => {
    try {
      return nft.interface.parseLog(log)?.name === 'NFTMinted';
    } catch {
      return false;
    }
  });

  if (event) {
    const parsedEvent = nft.interface.parseLog(event);
    const tokenId = parsedEvent.args.tokenId;
    console.log("\n✓ NFT Minted successfully!");
    console.log("Token ID:", tokenId.toString());
    console.log("Owner:", parsedEvent.args.minter);
    console.log("Token URI:", parsedEvent.args.tokenURI);
  }

  // Kiểm tra balance
  const balance = await nft.balanceOf(minter.address);
  console.log("\nTotal NFTs owned by", minter.address, ":", balance.toString());

  // Lấy danh sách token IDs
  const tokenIds = await nft.tokensOfOwner(minter.address);
  console.log("Token IDs:", tokenIds.map(id => id.toString()).join(", "));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
