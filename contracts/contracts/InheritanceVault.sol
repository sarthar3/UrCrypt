// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title InheritanceVault
 * @dev Dead Man's Switch for crypto inheritance
 * @notice Allows users to set up automatic inheritance of their crypto assets
 */
contract InheritanceVault is ReentrancyGuard, Ownable {
    struct Beneficiary {
        address wallet;
        uint256 percentage; // Percentage in basis points (100 = 1%)
        bool claimed;
    }

    struct Vault {
        address owner;
        uint256 lastHeartbeat;
        uint256 heartbeatInterval; // In seconds
        bool isActive;
        bool inheritanceTriggered;
        uint256 totalBeneficiaryPercentage;
    }

    // Mapping from vault owner to their vault
    mapping(address => Vault) public vaults;
    
    // Mapping from vault owner to their beneficiaries
    mapping(address => Beneficiary[]) public beneficiaries;
    
    // Events
    event VaultCreated(address indexed owner, uint256 heartbeatInterval);
    event HeartbeatRecorded(address indexed owner, uint256 timestamp);
    event BeneficiaryAdded(address indexed owner, address indexed beneficiary, uint256 percentage);
    event BeneficiaryRemoved(address indexed owner, address indexed beneficiary);
    event InheritanceTriggered(address indexed owner, uint256 timestamp);
    event InheritanceClaimed(address indexed owner, address indexed beneficiary, uint256 amount);
    event VaultDeactivated(address indexed owner);

    /**
     * @dev Create a new inheritance vault
     * @param _heartbeatInterval Time in seconds before inheritance can be claimed
     */
    function createVault(uint256 _heartbeatInterval) external {
        require(vaults[msg.sender].owner == address(0), "Vault already exists");
        require(_heartbeatInterval >= 30 days, "Interval must be at least 30 days");
        require(_heartbeatInterval <= 365 days, "Interval must be at most 365 days");

        vaults[msg.sender] = Vault({
            owner: msg.sender,
            lastHeartbeat: block.timestamp,
            heartbeatInterval: _heartbeatInterval,
            isActive: true,
            inheritanceTriggered: false,
            totalBeneficiaryPercentage: 0
        });

        emit VaultCreated(msg.sender, _heartbeatInterval);
    }

    /**
     * @dev Record a heartbeat to prove the owner is still alive
     */
    function heartbeat() external {
        Vault storage vault = vaults[msg.sender];
        require(vault.owner == msg.sender, "Vault does not exist");
        require(vault.isActive, "Vault is not active");
        require(!vault.inheritanceTriggered, "Inheritance already triggered");

        vault.lastHeartbeat = block.timestamp;
        emit HeartbeatRecorded(msg.sender, block.timestamp);
    }

    /**
     * @dev Add a beneficiary to the vault
     * @param _beneficiary Address of the beneficiary
     * @param _percentage Percentage in basis points (10000 = 100%)
     */
    function addBeneficiary(address _beneficiary, uint256 _percentage) external {
        Vault storage vault = vaults[msg.sender];
        require(vault.owner == msg.sender, "Vault does not exist");
        require(vault.isActive, "Vault is not active");
        require(!vault.inheritanceTriggered, "Inheritance already triggered");
        require(_beneficiary != address(0), "Invalid beneficiary address");
        require(_beneficiary != msg.sender, "Cannot add self as beneficiary");
        require(_percentage > 0 && _percentage <= 10000, "Invalid percentage");
        
        // Check if beneficiary already exists
        Beneficiary[] storage vaultBeneficiaries = beneficiaries[msg.sender];
        for (uint256 i = 0; i < vaultBeneficiaries.length; i++) {
            require(vaultBeneficiaries[i].wallet != _beneficiary, "Beneficiary already exists");
        }

        // Check total percentage doesn't exceed 100%
        require(
            vault.totalBeneficiaryPercentage + _percentage <= 10000,
            "Total percentage exceeds 100%"
        );

        beneficiaries[msg.sender].push(Beneficiary({
            wallet: _beneficiary,
            percentage: _percentage,
            claimed: false
        }));

        vault.totalBeneficiaryPercentage += _percentage;
        emit BeneficiaryAdded(msg.sender, _beneficiary, _percentage);
    }

    /**
     * @dev Remove a beneficiary from the vault
     * @param _beneficiary Address of the beneficiary to remove
     */
    function removeBeneficiary(address _beneficiary) external {
        Vault storage vault = vaults[msg.sender];
        require(vault.owner == msg.sender, "Vault does not exist");
        require(vault.isActive, "Vault is not active");
        require(!vault.inheritanceTriggered, "Inheritance already triggered");

        Beneficiary[] storage vaultBeneficiaries = beneficiaries[msg.sender];
        for (uint256 i = 0; i < vaultBeneficiaries.length; i++) {
            if (vaultBeneficiaries[i].wallet == _beneficiary) {
                vault.totalBeneficiaryPercentage -= vaultBeneficiaries[i].percentage;
                
                // Remove beneficiary by swapping with last element and popping
                vaultBeneficiaries[i] = vaultBeneficiaries[vaultBeneficiaries.length - 1];
                vaultBeneficiaries.pop();
                
                emit BeneficiaryRemoved(msg.sender, _beneficiary);
                return;
            }
        }
        revert("Beneficiary not found");
    }

    /**
     * @dev Check if inheritance can be claimed for a vault
     * @param _owner Address of the vault owner
     */
    function canClaimInheritance(address _owner) public view returns (bool) {
        Vault storage vault = vaults[_owner];
        if (!vault.isActive || vault.inheritanceTriggered) {
            return false;
        }
        return block.timestamp >= vault.lastHeartbeat + vault.heartbeatInterval;
    }

    /**
     * @dev Trigger inheritance for a vault (can be called by anyone)
     * @param _owner Address of the vault owner
     */
    function triggerInheritance(address _owner) external {
        require(canClaimInheritance(_owner), "Cannot trigger inheritance yet");
        
        Vault storage vault = vaults[_owner];
        vault.inheritanceTriggered = true;
        
        emit InheritanceTriggered(_owner, block.timestamp);
    }

    /**
     * @dev Claim inheritance for ETH
     * @param _owner Address of the deceased vault owner
     */
    function claimInheritanceETH(address _owner) external nonReentrant {
        Vault storage vault = vaults[_owner];
        require(vault.inheritanceTriggered, "Inheritance not triggered");
        
        Beneficiary[] storage vaultBeneficiaries = beneficiaries[_owner];
        uint256 beneficiaryIndex = findBeneficiaryIndex(_owner, msg.sender);
        require(beneficiaryIndex < vaultBeneficiaries.length, "Not a beneficiary");
        
        Beneficiary storage beneficiary = vaultBeneficiaries[beneficiaryIndex];
        require(!beneficiary.claimed, "Already claimed");
        
        uint256 vaultBalance = _owner.balance;
        uint256 inheritanceAmount = (vaultBalance * beneficiary.percentage) / 10000;
        
        beneficiary.claimed = true;
        
        (bool success, ) = payable(msg.sender).call{value: inheritanceAmount}("");
        require(success, "ETH transfer failed");
        
        emit InheritanceClaimed(_owner, msg.sender, inheritanceAmount);
    }

    /**
     * @dev Claim inheritance for ERC20 tokens
     * @param _owner Address of the deceased vault owner
     * @param _token Address of the ERC20 token
     */
    function claimInheritanceERC20(address _owner, address _token) external nonReentrant {
        Vault storage vault = vaults[_owner];
        require(vault.inheritanceTriggered, "Inheritance not triggered");
        
        Beneficiary[] storage vaultBeneficiaries = beneficiaries[_owner];
        uint256 beneficiaryIndex = findBeneficiaryIndex(_owner, msg.sender);
        require(beneficiaryIndex < vaultBeneficiaries.length, "Not a beneficiary");
        
        Beneficiary storage beneficiary = vaultBeneficiaries[beneficiaryIndex];
        require(!beneficiary.claimed, "Already claimed");
        
        IERC20 token = IERC20(_token);
        uint256 vaultBalance = token.balanceOf(_owner);
        uint256 inheritanceAmount = (vaultBalance * beneficiary.percentage) / 10000;
        
        beneficiary.claimed = true;
        
        require(token.transferFrom(_owner, msg.sender, inheritanceAmount), "Token transfer failed");
        
        emit InheritanceClaimed(_owner, msg.sender, inheritanceAmount);
    }

    /**
     * @dev Deactivate vault (owner only)
     */
    function deactivateVault() external {
        Vault storage vault = vaults[msg.sender];
        require(vault.owner == msg.sender, "Vault does not exist");
        require(vault.isActive, "Vault already inactive");
        
        vault.isActive = false;
        emit VaultDeactivated(msg.sender);
    }

    /**
     * @dev Get all beneficiaries for a vault
     * @param _owner Address of the vault owner
     */
    function getBeneficiaries(address _owner) external view returns (Beneficiary[] memory) {
        return beneficiaries[_owner];
    }

    /**
     * @dev Find beneficiary index in array
     * @param _owner Address of the vault owner
     * @param _beneficiary Address of the beneficiary
     */
    function findBeneficiaryIndex(address _owner, address _beneficiary) internal view returns (uint256) {
        Beneficiary[] storage vaultBeneficiaries = beneficiaries[_owner];
        for (uint256 i = 0; i < vaultBeneficiaries.length; i++) {
            if (vaultBeneficiaries[i].wallet == _beneficiary) {
                return i;
            }
        }
        return type(uint256).max;
    }

    /**
     * @dev Get vault details
     * @param _owner Address of the vault owner
     */
    function getVault(address _owner) external view returns (
        address owner,
        uint256 lastHeartbeat,
        uint256 heartbeatInterval,
        bool isActive,
        bool inheritanceTriggered,
        uint256 totalBeneficiaryPercentage
    ) {
        Vault storage vault = vaults[_owner];
        return (
            vault.owner,
            vault.lastHeartbeat,
            vault.heartbeatInterval,
            vault.isActive,
            vault.inheritanceTriggered,
            vault.totalBeneficiaryPercentage
        );
    }
}