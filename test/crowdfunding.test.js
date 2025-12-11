const { expect } = require("chai");
// const { ethers } = require("hardhat");

describe("Crowdfunding Contract", function () {
    let Crowdfunding;
    let crowdfunding;
    let owner;
    let supporter1;
    let supporter2;
    let supporter3;

    const goal = ethers.parseEther("1.0"); // 1 ETH goal
    const duration = 60 * 60 * 24; // 1 day in seconds

    beforeEach(async function () {
        // Get signers
        [owner, supporter1, supporter2, supporter3] = await ethers.getSigners();

        // console.log("owner: " + owner);
        const finalBalance = await owner.provider.getBalance(owner.address);
        // console.log("finalBalance: " + finalBalance);

        // Deploy contract
        Crowdfunding = await ethers.getContractFactory("Crowdfunding");
        crowdfunding = await Crowdfunding.deploy();
        await crowdfunding.waitForDeployment();
    });

    describe("Create Campaign", function () {
        it("should create a campaign successfully", async function () {
            const tx = await crowdfunding.connect(owner).createCampaign("Test Campaign", "Description", goal, 1);
            const receipt = await tx.wait();

            const campaignId = 0;
            const campaign = await crowdfunding.campaigns(campaignId);

            expect(campaign.title).to.equal("Test Campaign");
            expect(campaign.goal).to.equal(goal);
            expect(campaign.creator).to.equal(owner.address);
            expect(campaign.totalRaised).to.equal(0);
            expect(campaign.deadline).to.be.above(0);
        });
    });

    describe("Contribute", function () {
        it("should allow users to contribute to a campaign", async function () {
            const tx = await crowdfunding.connect(owner).createCampaign("Test Campaign", "Description", goal, 1);
            await tx.wait();

            const campaignId = 0;

            // Supporter 1 contributes 0.5 ETH
            await crowdfunding.connect(supporter1).contribute(campaignId, { value: ethers.parseEther("0.5") });
            const contribution1 = await crowdfunding.contributions(campaignId, supporter1.address);
            expect(contribution1).to.equal(ethers.parseEther("0.5"));

            // Supporter 2 contributes 0.5 ETH
            await crowdfunding.connect(supporter2).contribute(campaignId, { value: ethers.parseEther("0.5") });
            const contribution2 = await crowdfunding.contributions(campaignId, supporter2.address);
            expect(contribution2).to.equal(ethers.parseEther("0.5"));

            // Total raised should be 1 ETH now
            const campaign = await crowdfunding.campaigns(campaignId);
            expect(campaign.totalRaised).to.equal(ethers.parseEther("1.0"));
        });

        it("should not allow contributions after the campaign ends", async function () {
            const tx = await crowdfunding.connect(owner).createCampaign("Test Campaign", "Description", goal, 1);
            await tx.wait();

            const campaignId = 0;
            await ethers.provider.send("evm_increaseTime", [duration]); // Fast-forward time by 1 day
            await ethers.provider.send("evm_mine", []); // Mine a block

            await expect(
                crowdfunding.connect(supporter1).contribute(campaignId, { value: ethers.parseEther("0.5") })
            ).to.be.revertedWith("Campaign ended");
        });
    });

    describe("Withdraw Funds", function () {
        it("should allow the creator to withdraw funds if the campaign is successful", async function () {
            const tx = await crowdfunding.connect(owner).createCampaign("Test Campaign", "Description", goal, 1);
            await tx.wait();

            const campaignId = 0;
            await crowdfunding.connect(supporter1).contribute(campaignId, { value: ethers.parseEther("0.5") });
            await crowdfunding.connect(supporter2).contribute(campaignId, { value: ethers.parseEther("0.5") });

            // Fast-forward time to end of campaign
            await ethers.provider.send("evm_increaseTime", [duration]);
            await ethers.provider.send("evm_mine", []);

            const initialBalance = await owner.provider.getBalance(owner.address);
            console.log(initialBalance);

            const tx2 = await crowdfunding.connect(owner).withdrawFunds(campaignId);
            const receipt = await tx2.wait();
            const finalBalance = await owner.provider.getBalance(owner.address);
            console.log(finalBalance);

            // Gas cost
            const gasUsed = receipt.gasUsed * receipt.gasPrice;
            console.log(gasUsed, "gasUsed");

            const actualReceived = finalBalance - initialBalance + gasUsed;
            
            console.log(actualReceived, "actualReceived");

            expect(actualReceived).to.equal(ethers.parseEther("1.0"));
        });

        it("should not allow withdrawal if goal is not reached", async function () {
            const tx = await crowdfunding.connect(owner).createCampaign("Test Campaign", "Description", goal, 1);
            await tx.wait();

            const campaignId = 0;
            await crowdfunding.connect(supporter1).contribute(campaignId, { value: ethers.parseEther("0.5") });

            // Fast-forward time to end of campaign
            await ethers.provider.send("evm_increaseTime", [duration]);
            await ethers.provider.send("evm_mine", []);

            await expect(
                crowdfunding.connect(owner).withdrawFunds(campaignId)
            ).to.be.revertedWith("Goal not reached");
        });
    });

    describe("Refund", function () {
        it("should allow contributors to refund if campaign fails", async function () {
            const tx = await crowdfunding.connect(owner).createCampaign("Test Campaign", "Description", goal + goal, 1);
            await tx.wait();

            const campaignId = 0;
            await crowdfunding.connect(supporter1).contribute(campaignId, { value: ethers.parseEther("0.5") });
            await crowdfunding.connect(supporter2).contribute(campaignId, { value: ethers.parseEther("0.5") });

            // Fast-forward time to end of campaign and mark as failed
            await ethers.provider.send("evm_increaseTime", [duration]);
            await ethers.provider.send("evm_mine", []);

            await expect(
                crowdfunding.connect(supporter1).refund(campaignId)
            ).to.emit(crowdfunding, "Refunded").withArgs(campaignId, supporter1.address, ethers.parseEther("0.5"));

            const balance = await supporter1.provider.getBalance(supporter1.address);
            console.log(balance, 'supporter1 balance');
            expect(balance).to.be.above(ethers.parseEther("1000")); // Ensure refund was received
        });

        it("should not allow refunds after the campaign is successful", async function () {
            const tx = await crowdfunding.connect(owner).createCampaign("Test Campaign", "Description", goal, 1);
            await tx.wait();

            const campaignId = 0;
            await crowdfunding.connect(supporter1).contribute(campaignId, { value: ethers.parseEther("0.5") });
            await crowdfunding.connect(supporter2).contribute(campaignId, { value: ethers.parseEther("0.5") });

            // Fast-forward time to end of campaign and mark as successful
            await ethers.provider.send("evm_increaseTime", [duration]);
            await ethers.provider.send("evm_mine", []);

            await crowdfunding.connect(owner).withdrawFunds(campaignId); // Withdraw funds

            await expect(
                crowdfunding.connect(supporter1).refund(campaignId)
            ).to.be.revertedWith("Goal was reached");
        });
    });
});
