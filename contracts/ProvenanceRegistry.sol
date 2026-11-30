// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ProvenanceRegistry
 * @dev Cryptographic Research Provenance & Off-Chain/On-Chain Verification on Polygon Amoy (Chain ID 80002).
 * Stores zero sensitive genomic or patient data on-chain: only SHA-256 digests, source IDs, and timestamps.
 */
contract ProvenanceRegistry {
    struct ProvenanceRecord {
        bytes32 reportHash;      // Canonical SHA-256 fingerprint of research bundle
        string diseaseQuery;     // Standardized disease / target query
        string[] sourceIds;      // List of cited external database IDs (ClinVar, GEO, UniProt, PDB, etc.)
        uint256 timestamp;       // Block timestamp of attestation
        address researcher;      // Attestor wallet address
        bool exists;
    }

    // Mapping from reportHash -> ProvenanceRecord
    mapping(bytes32 => ProvenanceRecord) private records;

    // Registry of all anchored hashes for public auditability
    bytes32[] private registeredHashes;

    // Events
    event ProvenanceRecorded(
        bytes32 indexed reportHash,
        string diseaseQuery,
        string[] sourceIds,
        uint256 timestamp,
        address indexed researcher
    );

    error RecordAlreadyExists(bytes32 reportHash);
    error RecordNotFound(bytes32 reportHash);

    /**
     * @notice Records an off-chain research report SHA-256 hash on-chain.
     * @param _reportHash 32-byte SHA-256 fingerprint of the canonical JSON report.
     * @param _diseaseQuery Disease or genomic phenotype target.
     * @param _sourceIds Array of public database references.
     */
    function recordProvenance(
        bytes32 _reportHash,
        string calldata _diseaseQuery,
        string[] calldata _sourceIds
    ) external {
        if (records[_reportHash].exists) {
            revert RecordAlreadyExists(_reportHash);
        }

        records[_reportHash] = ProvenanceRecord({
            reportHash: _reportHash,
            diseaseQuery: _diseaseQuery,
            sourceIds: _sourceIds,
            timestamp: block.timestamp,
            researcher: msg.sender,
            exists: true
        });

        registeredHashes.push(_reportHash);

        emit ProvenanceRecorded(
            _reportHash,
            _diseaseQuery,
            _sourceIds,
            block.timestamp,
            msg.sender
        );
    }

    /**
     * @notice Verifies if a given report SHA-256 hash is anchored on Polygon Amoy.
     * @param _reportHash 32-byte SHA-256 fingerprint to verify.
     */
    function verifyProvenance(bytes32 _reportHash)
        external
        view
        returns (
            bool exists,
            address researcher,
            uint256 timestamp,
            string memory diseaseQuery
        )
    {
        ProvenanceRecord storage record = records[_reportHash];
        if (!record.exists) {
            return (false, address(0), 0, "");
        }
        return (
            true,
            record.researcher,
            record.timestamp,
            record.diseaseQuery
        );
    }

    /**
     * @notice Returns cited source IDs for a verified report hash.
     */
    function getSourceIds(bytes32 _reportHash) external view returns (string[] memory) {
        if (!records[_reportHash].exists) {
            revert RecordNotFound(_reportHash);
        }
        return records[_reportHash].sourceIds;
    }

    /**
     * @notice Returns total count of anchored provenance records.
     */
    function getTotalRecords() external view returns (uint256) {
        return registeredHashes.length;
    }
}
