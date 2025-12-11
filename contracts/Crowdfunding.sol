// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title Decentralized Crowdfunding Platform
 * @notice Allows users to create crowdfunding campaigns, contribute ETH, 
 *         and withdraw or refund based on success.
 */
contract Crowdfunding {

    /// @notice Each campaign's data
    struct Campaign {
        address payable creator; // 发起人
        string title;            // 项目名称
        string description;      // 描述
        uint256 goal;            // 目标金额 (wei)
        uint256 deadline;        // 结束时间戳
        uint256 totalRaised;     // 当前已筹金额
        bool fundsWithdrawn;     // 是否已被发起人提取
    }

    /// All campaigns stored in dynamic array
    Campaign[] public campaigns;

    /// campaignId => (donor => contributedAmount)
    mapping(uint256 => mapping(address => uint256)) public contributions;

    mapping(uint256 => address[]) public supporters;


    /// @notice Campaign status for frontend display
    enum CampaignStatus {
        Active,
        Successful,
        Failed
    }

    // ------ Events ------
    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed creator,
        uint256 goal,
        uint256 deadline
    );

    event Contributed(
        uint256 indexed campaignId,
        address indexed supporter,
        uint256 amount
    );

    event FundsWithdrawn(
        uint256 indexed campaignId,
        address indexed creator,
        uint256 amount
    );

    event Refunded(
        uint256 indexed campaignId,
        address indexed supporter,
        uint256 amount
    );

    // ------ Public Views ------

    /// @notice Returns number of campaigns
    function getCampaignCount() external view returns (uint256) {
        return campaigns.length;
    }

    /// @notice Returns campaign status
    function getStatus(uint256 _campaignId) public view returns (CampaignStatus) {
        Campaign memory c = campaigns[_campaignId];

        if (block.timestamp * 1000 < c.deadline) {
            return CampaignStatus.Active;
        } else if (c.totalRaised >= c.goal) {
            return CampaignStatus.Successful;
        } else {
            return CampaignStatus.Failed;
        }
    }

    // ------ Core Functions: To Implement Tomorrow ------

    /**
     * @notice Create a new crowdfunding campaign
     * @param _title Title of campaign
     * @param _description Description of campaign
     * @param _goal Fundraising target in wei
     * @param _duration Duration in seconds from now
     */
    function createCampaign(
        string calldata _title,
        string calldata _description,
        uint256 _goal,
        uint256 _duration
    ) external {
        require(_goal > 0, "Goal must be > 0");
        require(_duration >= 1, "Duration must be >= 1 day");

        // deadline = 当前时间 + 时长
        uint256 deadline = (block.timestamp + (_duration * 1 days)) * 1000;

        campaigns.push(Campaign({
            creator: payable(msg.sender),
            title: _title,
            description: _description,
            goal: _goal,
            deadline: deadline,
            totalRaised: 0,
            fundsWithdrawn: false
        }));

        uint256 campaignId = campaigns.length - 1;
        emit CampaignCreated(campaignId, msg.sender, _goal, deadline);
    }

    /**
     * @notice Contribute ETH to a campaign
     * @param _campaignId The campaign ID to fund
     */
    function contribute(uint256 _campaignId) external payable {
        Campaign storage c = campaigns[_campaignId];

        require(msg.value > 0, "Must send ETH");
        require(block.timestamp * 1000 < c.deadline, "Campaign ended");

        // If the user hasn't donated before, add them to the list.
        if (contributions[_campaignId][msg.sender] == 0) {
            supporters[_campaignId].push(msg.sender);
        }

        contributions[_campaignId][msg.sender] += msg.value;

        c.totalRaised += msg.value;

        emit Contributed(_campaignId, msg.sender, msg.value);
    }

    /**
     * @notice Withdraw raised funds if campaign successful
     * @param _campaignId ID of the campaign to withdraw from
     */
    function withdrawFunds(uint256 _campaignId) external {
        Campaign storage c = campaigns[_campaignId];

        require(msg.sender == c.creator, "Not creator");
        require(block.timestamp * 1000 >= c.deadline, "Campaign not ended yet");
        require(c.totalRaised >= c.goal, "Goal not reached");
        require(!c.fundsWithdrawn, "Already withdrawn");


        c.fundsWithdrawn = true;

        uint256 amount = c.totalRaised;
        (bool success, ) = c.creator.call{value: amount}("");
        require(success, "Transfer failed");

        emit FundsWithdrawn(_campaignId, msg.sender, amount);
    }

    /**
     * @notice Refund contributor if campaign failed
     * @param _campaignId ID of campaign to refund from
     */
    function refund(uint256 _campaignId) external {
        Campaign storage c = campaigns[_campaignId];

        require(block.timestamp * 1000 >= c.deadline, "Not ended yet");
        require(c.totalRaised < c.goal, "Goal was reached");

        uint256 contributed = contributions[_campaignId][msg.sender];
        require(contributed > 0, "Nothing to refund");

        contributions[_campaignId][msg.sender] = 0;
        (bool success, ) = msg.sender.call{value: contributed}("");
        require(success, "Refund failed");

        emit Refunded(_campaignId, msg.sender, contributed);
    }

    function getSupporters(uint256 _campaignId) external view returns (address[] memory) {
        return supporters[_campaignId];
    }
}
