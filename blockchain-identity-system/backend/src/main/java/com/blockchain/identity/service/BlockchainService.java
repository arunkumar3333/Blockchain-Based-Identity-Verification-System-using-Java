package com.blockchain.identity.service;

import com.blockchain.identity.model.Block;
import com.blockchain.identity.repository.BlockRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

/**
 * Core blockchain service implementing the custom Java blockchain logic.
 * Handles block creation, hash computation, and chain integrity validation.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BlockchainService {

    private final BlockRepository blockRepository;

    private static final String GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";

    /**
     * Initializes the blockchain with a genesis block if none exists.
     */
    @Transactional
    public void initializeBlockchain() {
        if (blockRepository.count() == 0) {
            log.info("Initializing blockchain with genesis block...");
            Block genesis = new Block();
            genesis.setBlockIndex(0L);
            genesis.setPreviousHash(GENESIS_HASH);
            genesis.setCredentialHash("GENESIS");
            genesis.setDataPayload("{\"type\":\"GENESIS\",\"message\":\"Blockchain Identity System Genesis Block\"}");
            genesis.setNonce(0L);
            genesis.setTimestamp(LocalDateTime.now());
            genesis.setMerkleRoot(computeHash("GENESIS"));
            genesis.setIsGenesis(true);
            genesis.setBlockHash(computeBlockHash(genesis));
            blockRepository.save(genesis);
            log.info("Genesis block created with hash: {}", genesis.getBlockHash());
        }
    }

    /**
     * Adds a new block to the blockchain containing the given credential hash.
     */
    @Transactional
    public Block addBlock(String credentialHash, String dataPayload) {
        Block lastBlock = blockRepository.findTopByOrderByBlockIndexDesc()
                .orElseThrow(() -> new IllegalStateException("Blockchain not initialized"));

        Block newBlock = new Block();
        newBlock.setBlockIndex(lastBlock.getBlockIndex() + 1);
        newBlock.setPreviousHash(lastBlock.getBlockHash());
        newBlock.setCredentialHash(credentialHash);
        newBlock.setDataPayload(dataPayload);
        newBlock.setTimestamp(LocalDateTime.now());
        newBlock.setMerkleRoot(computeHash(credentialHash));
        newBlock.setNonce(mineBlock(newBlock));
        newBlock.setBlockHash(computeBlockHash(newBlock));
        newBlock.setIsGenesis(false);

        Block saved = blockRepository.save(newBlock);
        log.info("New block added at index {} with hash: {}", saved.getBlockIndex(), saved.getBlockHash());
        return saved;
    }

    /**
     * Verifies a credential hash exists on the blockchain and the chain is intact.
     */
    public boolean verifyCredential(String credentialHash) {
        Optional<Block> blockOpt = blockRepository.findByCredentialHash(credentialHash);
        if (blockOpt.isEmpty()) {
            log.warn("Credential hash not found on blockchain: {}", credentialHash);
            return false;
        }
        // Validate the block's hash integrity
        Block block = blockOpt.get();
        String recomputedHash = computeBlockHash(block);
        boolean valid = recomputedHash.equals(block.getBlockHash());
        log.info("Credential verification result for hash {}: {}", credentialHash, valid ? "VALID" : "TAMPERED");
        return valid;
    }

    /**
     * Validates the entire blockchain integrity by checking each block's hash chain.
     */
    public boolean validateChain() {
        List<Block> chain = blockRepository.findAll();
        chain.sort((a, b) -> Long.compare(a.getBlockIndex(), b.getBlockIndex()));

        for (int i = 1; i < chain.size(); i++) {
            Block current = chain.get(i);
            Block previous = chain.get(i - 1);

            // Verify current block hash
            if (!computeBlockHash(current).equals(current.getBlockHash())) {
                log.error("Block {} has invalid hash!", current.getBlockIndex());
                return false;
            }

            // Verify chain linkage
            if (!current.getPreviousHash().equals(previous.getBlockHash())) {
                log.error("Block {} has broken chain link!", current.getBlockIndex());
                return false;
            }
        }
        return true;
    }

    /**
     * Computes SHA-256 hash of a block's content.
     */
    public String computeBlockHash(Block block) {
        String content = block.getBlockIndex()
                + block.getPreviousHash()
                + block.getCredentialHash()
                + block.getTimestamp().toString()
                + block.getNonce()
                + block.getMerkleRoot();
        return computeHash(content);
    }

    /**
     * Computes SHA-256 hash of any string input.
     */
    public String computeHash(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }

    /**
     * Simple proof-of-work: find nonce such that hash starts with "00".
     */
    private long mineBlock(Block block) {
        long nonce = 0;
        block.setNonce(nonce);
        String hash = computeBlockHash(block);
        while (!hash.startsWith("00")) {
            nonce++;
            block.setNonce(nonce);
            hash = computeBlockHash(block);
        }
        return nonce;
    }

    /**
     * Retrieves the full blockchain ledger.
     */
    public List<Block> getFullChain() {
        List<Block> chain = blockRepository.findAll();
        chain.sort((a, b) -> Long.compare(a.getBlockIndex(), b.getBlockIndex()));
        return chain;
    }

    /**
     * Finds a block by its credential hash.
     */
    public Optional<Block> findBlockByCredentialHash(String credentialHash) {
        return blockRepository.findByCredentialHash(credentialHash);
    }
}
