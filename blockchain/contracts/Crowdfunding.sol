// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Educational crowdfunding contract. Not audited; use only on a local/test network.
contract Crowdfunding {
    struct Campaign {
        address payable creator;
        string title;
        string description;
        uint256 target;
        uint256 raised;
        uint256 deadline;
        bool withdrawn;
    }

    uint256 public campaignCount;
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => mapping(address => uint256)) public contributions;
    mapping(uint256 => address[]) private donors;

    event CampaignCreated(uint256 indexed campaignId, address indexed creator, string title, uint256 target, uint256 deadline);
    event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount);
    event FundsWithdrawn(uint256 indexed campaignId, address indexed creator, uint256 amount);
    event RefundClaimed(uint256 indexed campaignId, address indexed donor, uint256 amount);

    modifier validCampaign(uint256 id) {
        require(id > 0 && id <= campaignCount, "Campaign does not exist");
        _;
    }

    function createCampaign(string calldata title, string calldata description, uint256 targetWei, uint256 deadline)
        external returns (uint256)
    {
        require(bytes(title).length > 0 && bytes(title).length <= 120, "Invalid title");
        require(bytes(description).length > 0 && bytes(description).length <= 3000, "Invalid description");
        require(targetWei > 0, "Target must be positive");
        require(deadline > block.timestamp, "Deadline must be in future");
        campaignCount++;
        campaigns[campaignCount] = Campaign(payable(msg.sender), title, description, targetWei, 0, deadline, false);
        emit CampaignCreated(campaignCount, msg.sender, title, targetWei, deadline);
        return campaignCount;
    }

    function donate(uint256 id) external payable validCampaign(id) {
        Campaign storage c = campaigns[id];
        require(block.timestamp < c.deadline, "Campaign has ended");
        require(msg.value > 0, "Donation must be positive");
        if (contributions[id][msg.sender] == 0) donors[id].push(msg.sender);
        contributions[id][msg.sender] += msg.value;
        c.raised += msg.value;
        emit DonationReceived(id, msg.sender, msg.value);
    }

    function withdrawFunds(uint256 id) external validCampaign(id) {
        Campaign storage c = campaigns[id];
        require(msg.sender == c.creator, "Only creator");
        require(block.timestamp >= c.deadline, "Campaign still active");
        require(c.raised >= c.target, "Target not reached");
        require(!c.withdrawn, "Already withdrawn");
        c.withdrawn = true;
        uint256 amount = c.raised;
        (bool ok, ) = c.creator.call{value: amount}("");
        require(ok, "Transfer failed");
        emit FundsWithdrawn(id, c.creator, amount);
    }

    function claimRefund(uint256 id) external validCampaign(id) {
        Campaign storage c = campaigns[id];
        require(block.timestamp >= c.deadline, "Campaign still active");
        require(c.raised < c.target, "Target was reached");
        uint256 amount = contributions[id][msg.sender];
        require(amount > 0, "No refundable contribution");
        contributions[id][msg.sender] = 0;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "Refund failed");
        emit RefundClaimed(id, msg.sender, amount);
    }

    function getDonors(uint256 id) external view validCampaign(id) returns (address[] memory) {
        return donors[id];
    }
}
