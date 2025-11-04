// Test script to verify contract deployment
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🔍 Checking contract deployment...\n");

  // 1. Check if deployment file exists
  const deploymentPath = path.join(__dirname, "..", "deployments", "localhost.json");
  if (!fs.existsSync(deploymentPath)) {
    console.error("❌ Deployment file not found!");
    console.log("   Run: npm run deploy");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  const nftAddress = deployment.CryptoNFT;

  if (!nftAddress) {
    console.error("❌ CryptoNFT address not found in deployment file!");
    process.exit(1);
  }

  console.log("✅ Deployment file found");
  console.log("📍 CryptoNFT address:", nftAddress);
  console.log();

  // 2. Try to connect to the contract
  try {
    const CryptoNFT = await hre.ethers.getContractFactory("CryptoNFT");
    const nft = CryptoNFT.attach(nftAddress);

    // 3. Get contract info
    const name = await nft.name();
    const symbol = await nft.symbol();
    const mintPrice = await nft.mintPrice();
    const maxSupply = await nft.maxSupply();
    const totalSupply = await nft.totalSupply();

    console.log("✅ Contract is accessible!");
    console.log("📊 Contract Information:");
    console.log("   Name:", name);
    console.log("   Symbol:", symbol);
    console.log("   Mint Price:", hre.ethers.formatEther(mintPrice), "ETH");
    console.log("   Max Supply:", maxSupply.toString());
    console.log("   Total Minted:", totalSupply.toString());
    console.log();

    // 4. Check accounts
    const [deployer, account1] = await hre.ethers.getSigners();
    console.log("👤 Test Accounts:");
    console.log("   Deployer:", deployer.address);
    console.log("   Account #1:", account1.address);
    console.log();

    // 5. Check balances
    const deployerBalance = await nft.balanceOf(deployer.address);
    const account1Balance = await nft.balanceOf(account1.address);
    console.log("💼 NFT Balances:");
    console.log("   Deployer:", deployerBalance.toString(), "NFTs");
    console.log("   Account #1:", account1Balance.toString(), "NFTs");
    console.log();

    console.log("✅ All checks passed! Contract is working correctly.");
    console.log();
    console.log("🚀 Next steps:");
    console.log("   1. Make sure Hardhat node is running: npx hardhat node");
    console.log("   2. Start frontend: cd frontend && npm run dev");
    console.log("   3. Connect MetaMask to Hardhat network (Chain ID: 31337)");
    console.log("   4. Import account with private key from Hardhat node");
    console.log("   5. Open http://localhost:5173 (or 5174 if 5173 is busy)");

  } catch (error) {
    console.error("❌ Error connecting to contract:", error.message);
    console.log();
    console.log("💡 Troubleshooting:");
    console.log("   1. Is Hardhat node running? Run: npx hardhat node");
    console.log("   2. Deploy the contract: npm run deploy");
    console.log("   3. Check if contract compiled: npm run build");
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
