const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);

  // Deploy CryptoNFT contract
  console.log("\nDeploying CryptoNFT...");
  const CryptoNFT = await hre.ethers.getContractFactory("CryptoNFT");
  const nft = await CryptoNFT.deploy();
  await nft.waitForDeployment();

  const address = await nft.getAddress();
  console.log("CryptoNFT deployed to:", address);

  // Show contract info
  const name = await nft.name();
  const symbol = await nft.symbol();
  const mintPrice = await nft.mintPrice();
  const maxSupply = await nft.maxSupply();
  
  console.log("\nContract Info:");
  console.log("- Name:", name);
  console.log("- Symbol:", symbol);
  console.log("- Mint Price:", hre.ethers.formatEther(mintPrice), "ETH");
  console.log("- Max Supply:", maxSupply.toString());
  console.log("- Deployer:", deployer.address);

  // Persist address for later scripts/MetaMask import
  const outDir = path.join(__dirname, "..", "deployments");
  const outFile = path.join(outDir, "localhost.json");
  const data = { CryptoNFT: address };
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(data, null, 2));
  console.log("\nSaved deployment to:", outFile);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
