package com.blockchain.identity.service;

import com.blockchain.identity.model.Block;
import com.blockchain.identity.model.IdentityCredential;
import com.blockchain.identity.model.User;
import com.blockchain.identity.repository.IdentityCredentialRepository;
import com.blockchain.identity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service for issuing, managing, and verifying identity credentials.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CredentialService {

    private final IdentityCredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final BlockchainService blockchainService;
    private final AuditService auditService;

    /**
     * Issues a new identity credential for a user and records it on the blockchain.
     */
    @Transactional
    public IdentityCredential issueCredential(Long userId, String credentialType,
                                               String issuedBy, String metadata,
                                               LocalDateTime expiresAt) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        // Build credential data string for hashing
        String credentialData = user.getDocumentId()
                + user.getFullName()
                + user.getDateOfBirth()
                + credentialType
                + issuedBy
                + LocalDateTime.now();

        String credentialHash = blockchainService.computeHash(credentialData);

        if (credentialRepository.existsByCredentialHash(credentialHash)) {
            throw new RuntimeException("Credential already exists for this user and type");
        }

        // Add to blockchain
        String payload = String.format(
                "{\"userId\":\"%d\",\"documentId\":\"%s\",\"credentialType\":\"%s\",\"issuedBy\":\"%s\"}",
                userId, user.getDocumentId(), credentialType, issuedBy
        );
        Block block = blockchainService.addBlock(credentialHash, payload);

        // Save credential record
        IdentityCredential credential = new IdentityCredential();
        credential.setUser(user);
        credential.setCredentialHash(credentialHash);
        credential.setCredentialType(credentialType);
        credential.setIssuedBy(issuedBy);
        credential.setBlockHash(block.getBlockHash());
        credential.setPreviousBlockHash(block.getPreviousHash());
        credential.setBlockIndex(block.getBlockIndex());
        credential.setStatus(IdentityCredential.CredentialStatus.ACTIVE);
        credential.setIssuedAt(LocalDateTime.now());
        credential.setExpiresAt(expiresAt);
        credential.setMetadata(metadata);

        IdentityCredential saved = credentialRepository.save(credential);

        auditService.log("ISSUE_CREDENTIAL", issuedBy, String.valueOf(userId),
                credentialHash, "SUCCESS", "Credential issued: " + credentialType, null);

        log.info("Credential issued for user {} with hash {}", userId, credentialHash);
        return saved;
    }

    /**
     * Verifies a credential hash against the blockchain.
     */
    public VerificationResult verifyCredential(String credentialHash, String requestedBy) {
        Optional<IdentityCredential> credOpt = credentialRepository.findByCredentialHash(credentialHash);

        if (credOpt.isEmpty()) {
            auditService.log("VERIFY_CREDENTIAL", requestedBy, null,
                    credentialHash, "FAILED", "Credential not found in database", null);
            return new VerificationResult(false, "NOT_FOUND", "Credential not found in the system", null);
        }

        IdentityCredential credential = credOpt.get();

        // Check expiry
        if (credential.getExpiresAt() != null && credential.getExpiresAt().isBefore(LocalDateTime.now())) {
            auditService.log("VERIFY_CREDENTIAL", requestedBy, String.valueOf(credential.getUser().getId()),
                    credentialHash, "FAILED", "Credential expired", null);
            return new VerificationResult(false, "EXPIRED", "Credential has expired", credential);
        }

        // Check status
        if (credential.getStatus() != IdentityCredential.CredentialStatus.ACTIVE) {
            return new VerificationResult(false, "INACTIVE",
                    "Credential status: " + credential.getStatus(), credential);
        }

        // Verify on blockchain
        boolean onChain = blockchainService.verifyCredential(credentialHash);
        if (!onChain) {
            auditService.log("VERIFY_CREDENTIAL", requestedBy, String.valueOf(credential.getUser().getId()),
                    credentialHash, "TAMPERED", "Blockchain hash mismatch", null);
            return new VerificationResult(false, "TAMPERED", "Credential has been tampered with!", credential);
        }

        auditService.log("VERIFY_CREDENTIAL", requestedBy, String.valueOf(credential.getUser().getId()),
                credentialHash, "SUCCESS", "Credential verified successfully", null);

        return new VerificationResult(true, "VALID", "Credential is valid and verified on blockchain", credential);
    }

    /**
     * Revokes a credential.
     */
    @Transactional
    public IdentityCredential revokeCredential(Long credentialId, String revokedBy) {
        IdentityCredential credential = credentialRepository.findById(credentialId)
                .orElseThrow(() -> new RuntimeException("Credential not found"));

        credential.setStatus(IdentityCredential.CredentialStatus.REVOKED);
        credential.setRevokedAt(LocalDateTime.now());
        IdentityCredential saved = credentialRepository.save(credential);

        auditService.log("REVOKE_CREDENTIAL", revokedBy,
                String.valueOf(credential.getUser().getId()),
                credential.getCredentialHash(), "SUCCESS", "Credential revoked", null);

        return saved;
    }

    public List<IdentityCredential> getUserCredentials(Long userId) {
        return credentialRepository.findByUserId(userId);
    }

    public Optional<IdentityCredential> findByHash(String hash) {
        return credentialRepository.findByCredentialHash(hash);
    }

    /**
     * Result object for credential verification.
     */
    public record VerificationResult(
            boolean valid,
            String status,
            String message,
            IdentityCredential credential
    ) {}
}
