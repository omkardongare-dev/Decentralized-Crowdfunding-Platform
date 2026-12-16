const hre = require("hardhat");

async function main() {
  const Factory = await hre.ethers.getContractFactory("Crowdfunding");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();
  console.log("Crowdfunding deployed to:", await contract.getAddress());
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
