async function main() {
  const CrowdFunding = await ethers.getContractFactory("Crowdfunding");
  const contract = await CrowdFunding.deploy();
  await contract.waitForDeployment();

  console.log("CrowdFunding deployed to:", await contract.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
