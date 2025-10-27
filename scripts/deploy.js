const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const Crypto = await hre.ethers.getContractFactory("Crypto");
  const crypto = await Crypto.deploy();
  await crypto.waitForDeployment();

  const address = await crypto.getAddress();
  console.log("Crypto deployed to:", address);

  // Show deployer balance of tokens
  const bal = await crypto.balanceOf(deployer.address);
  console.log("Deployer token balance:", bal.toString());

  // Persist address for later scripts/MetaMask import
  const outDir = path.join(__dirname, "..", "deployments");
  const outFile = path.join(outDir, "localhost.json");
  const data = { Crypto: address };
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(data, null, 2));
  console.log("Saved deployment to:", outFile);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
