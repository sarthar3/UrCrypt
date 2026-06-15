// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title SocialRecovery
 * @dev Social recovery system for wallet access without seed phrases
 * @notice Allows users to recover wallet access through trusted guardians
 */
contract SocialRecovery is ReentrancyGuard {
    struct RecoveryConfig {
        address owner;
        address[] guardians;
        uint256 threshold; // Number of guardians needed for recovery
        uint256 recoveryDelay; // Time delay in seconds before recovery completes
        bool isActive;
    }

    struct RecoveryRequest {
        address newOwner;
        uint256 approvalCount;
        uint256 initiatedAt;
        bool executed;
        mapping(address => bool) approvals;
    }

    // Mapping from wallet address to recovery configuration
    mapping(address => RecoveryConfig) public recoveryConfigs;
    
    // Mapping from wallet address to active recovery request
    mapping(address => RecoveryRequest) public recoveryRequests;

    // Events
    event RecoveryConfigured(
        address indexed wallet,
        address[] guardians,
        uint256 threshold,
        uint256 recoveryDelay
    );
    event GuardianAdded(address indexed wallet, address indexed guardian);
    event GuardianRemoved(address indexed wallet, address indexed guardian);
    event RecoveryInitiated(address indexed wallet, address indexed newOwner, uint256 timestamp);
    event RecoveryApproved(address indexed wallet, address indexed guardian);
    event RecoveryExecuted(address indexed wallet, address indexed newOwner);
    event RecoveryCancelled(address indexed wallet);

    modifier onlyOwner(address _wallet) {
        require(recoveryConfigs[_wallet].owner == msg.sender, "Not the owner");
        _;
    }

    modifier onlyGuardian(address _wallet) {
        require(isGuardian(_wallet, msg.sender), "Not a guardian");
        _;
    }

    /**
     * @dev Configure social recovery for a wallet
     * @param _guardians Array of guardian addresses
     * @param _threshold Number of guardians needed for recovery
     * @param _recoveryDelay Time delay before recovery completes (in seconds)
     */
    function configureRecovery(
        address[] memory _guardians,
        uint256 _threshold,
        uint256 _recoveryDelay
    ) external {
        require(_guardians.length >= 3, "Minimum 3 guardians required");
        require(_guardians.length <= 10, "Maximum 10 guardians allowed");
        require(_threshold >= 2, "Threshold must be at least 2");
        require(_threshold <= _guardians.length, "Threshold exceeds guardian count");
        require(_recoveryDelay >= 24 hours, "Recovery delay must be at least 24 hours");
        require(_recoveryDelay <= 7 days, "Recovery delay must be at most 7 days");
        require(recoveryConfigs[msg.sender].owner == address(0), "Recovery already configured");

        // Validate guardians
        for (uint256 i = 0; i < _guardians.length; i++) {
            require(_guardians[i] != address(0), "Invalid guardian address");
            require(_guardians[i] != msg.sender, "Cannot add self as guardian");
            
            // Check for duplicates
            for (uint256 j = i + 1; j < _guardians.length; j++) {
                require(_guardians[i] != _guardians[j], "Duplicate guardian");
            }
        }

        recoveryConfigs[msg.sender] = RecoveryConfig({
            owner: msg.sender,
            guardians: _guardians,
            threshold: _threshold,
            recoveryDelay: _recoveryDelay,
            isActive: true
        });

        emit RecoveryConfigured(msg.sender, _guardians, _threshold, _recoveryDelay);
    }

    /**
     * @dev Add a guardian to the recovery configuration
     * @param _guardian Address of the guardian to add
     */
    function addGuardian(address _guardian) external onlyOwner(msg.sender) {
        RecoveryConfig storage config = recoveryConfigs[msg.sender];
        require(config.isActive, "Recovery not configured");
        require(_guardian != address(0), "Invalid guardian address");
        require(_guardian != msg.sender, "Cannot add self as guardian");
        require(!isGuardian(msg.sender, _guardian), "Guardian already exists");
        require(config.guardians.length < 10, "Maximum guardians reached");

        config.guardians.push(_guardian);
        emit GuardianAdded(msg.sender, _guardian);
    }

    /**
     * @dev Remove a guardian from the recovery configuration
     * @param _guardian Address of the guardian to remove
     */
    function removeGuardian(address _guardian) external onlyOwner(msg.sender) {
        RecoveryConfig storage config = recoveryConfigs[msg.sender];
        require(config.isActive, "Recovery not configured");
        
        uint256 guardianIndex = findGuardianIndex(msg.sender, _guardian);
        require(guardianIndex < config.guardians.length, "Guardian not found");
        
        // Ensure threshold is still valid after removal
        require(config.guardians.length - 1 >= config.threshold, "Would break threshold requirement");

        // Remove guardian by swapping with last element and popping
        config.guardians[guardianIndex] = config.guardians[config.guardians.length - 1];
        config.guardians.pop();

        emit GuardianRemoved(msg.sender, _guardian);
    }

    /**
     * @dev Initiate wallet recovery process
     * @param _wallet Address of the wallet to recover
     * @param _newOwner Address of the new owner
     */
    function initiateRecovery(address _wallet, address _newOwner) external onlyGuardian(_wallet) {
        RecoveryConfig storage config = recoveryConfigs[_wallet];
        require(config.isActive, "Recovery not configured");
        require(_newOwner != address(0), "Invalid new owner address");
        require(_newOwner != config.owner, "New owner same as current owner");
        require(!recoveryRequests[_wallet].executed, "Recovery already executed");
        require(recoveryRequests[_wallet].initiatedAt == 0, "Recovery already in progress");

        RecoveryRequest storage request = recoveryRequests[_wallet];
        request.newOwner = _newOwner;
        request.approvalCount = 1;
        request.initiatedAt = block.timestamp;
        request.executed = false;
        request.approvals[msg.sender] = true;

        emit RecoveryInitiated(_wallet, _newOwner, block.timestamp);
        emit RecoveryApproved(_wallet, msg.sender);
    }

    /**
     * @dev Approve a recovery request
     * @param _wallet Address of the wallet being recovered
     */
    function approveRecovery(address _wallet) external onlyGuardian(_wallet) {
        RecoveryRequest storage request = recoveryRequests[_wallet];
        require(request.initiatedAt > 0, "No recovery in progress");
        require(!request.executed, "Recovery already executed");
        require(!request.approvals[msg.sender], "Already approved");

        request.approvals[msg.sender] = true;
        request.approvalCount++;

        emit RecoveryApproved(_wallet, msg.sender);
    }

    /**
     * @dev Execute recovery after threshold and delay are met
     * @param _wallet Address of the wallet to recover
     */
    function executeRecovery(address _wallet) external nonReentrant {
        RecoveryConfig storage config = recoveryConfigs[_wallet];
        RecoveryRequest storage request = recoveryRequests[_wallet];
        
        require(config.isActive, "Recovery not configured");
        require(request.initiatedAt > 0, "No recovery in progress");
        require(!request.executed, "Recovery already executed");
        require(request.approvalCount >= config.threshold, "Threshold not met");
        require(
            block.timestamp >= request.initiatedAt + config.recoveryDelay,
            "Recovery delay not passed"
        );

        request.executed = true;
        config.owner = request.newOwner;

        emit RecoveryExecuted(_wallet, request.newOwner);
    }

    /**
     * @dev Cancel an ongoing recovery request (owner only)
     * @param _wallet Address of the wallet
     */
    function cancelRecovery(address _wallet) external onlyOwner(_wallet) {
        RecoveryRequest storage request = recoveryRequests[_wallet];
        require(request.initiatedAt > 0, "No recovery in progress");
        require(!request.executed, "Recovery already executed");

        delete recoveryRequests[_wallet];
        emit RecoveryCancelled(_wallet);
    }

    /**
     * @dev Check if an address is a guardian for a wallet
     * @param _wallet Address of the wallet
     * @param _guardian Address to check
     */
    function isGuardian(address _wallet, address _guardian) public view returns (bool) {
        RecoveryConfig storage config = recoveryConfigs[_wallet];
        for (uint256 i = 0; i < config.guardians.length; i++) {
            if (config.guardians[i] == _guardian) {
                return true;
            }
        }
        return false;
    }

    /**
     * @dev Find guardian index in array
     * @param _wallet Address of the wallet
     * @param _guardian Address of the guardian
     */
    function findGuardianIndex(address _wallet, address _guardian) internal view returns (uint256) {
        RecoveryConfig storage config = recoveryConfigs[_wallet];
        for (uint256 i = 0; i < config.guardians.length; i++) {
            if (config.guardians[i] == _guardian) {
                return i;
            }
        }
        return type(uint256).max;
    }

    /**
     * @dev Get all guardians for a wallet
     * @param _wallet Address of the wallet
     */
    function getGuardians(address _wallet) external view returns (address[] memory) {
        return recoveryConfigs[_wallet].guardians;
    }

    /**
     * @dev Get recovery configuration details
     * @param _wallet Address of the wallet
     */
    function getRecoveryConfig(address _wallet) external view returns (
        address owner,
        uint256 guardianCount,
        uint256 threshold,
        uint256 recoveryDelay,
        bool isActive
    ) {
        RecoveryConfig storage config = recoveryConfigs[_wallet];
        return (
            config.owner,
            config.guardians.length,
            config.threshold,
            config.recoveryDelay,
            config.isActive
        );
    }

    /**
     * @dev Get recovery request details
     * @param _wallet Address of the wallet
     */
    function getRecoveryRequest(address _wallet) external view returns (
        address newOwner,
        uint256 approvalCount,
        uint256 initiatedAt,
        bool executed
    ) {
        RecoveryRequest storage request = recoveryRequests[_wallet];
        return (
            request.newOwner,
            request.approvalCount,
            request.initiatedAt,
            request.executed
        );
    }

    /**
     * @dev Check if recovery can be executed
     * @param _wallet Address of the wallet
     */
    function canExecuteRecovery(address _wallet) external view returns (bool) {
        RecoveryConfig storage config = recoveryConfigs[_wallet];
        RecoveryRequest storage request = recoveryRequests[_wallet];
        
        if (!config.isActive || request.initiatedAt == 0 || request.executed) {
            return false;
        }
        
        if (request.approvalCount < config.threshold) {
            return false;
        }
        
        if (block.timestamp < request.initiatedAt + config.recoveryDelay) {
            return false;
        }
        
        return true;
    }
}