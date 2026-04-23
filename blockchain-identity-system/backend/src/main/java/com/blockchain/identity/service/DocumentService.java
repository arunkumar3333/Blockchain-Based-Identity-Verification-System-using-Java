package com.blockchain.identity.service;

import com.blockchain.identity.dto.DocumentSubmitRequest;
import com.blockchain.identity.model.DocumentSubmission;
import com.blockchain.identity.model.IdentityCredential;
import com.blockchain.identity.model.User;
import com.blockchain.identity.repository.DocumentSubmissionRepository;
import com.blockchain.identity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Handles document submission, admin review, and blockchain credential issuance.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DocumentService {

    private final DocumentSubmissionRepository submissionRepository;
    private final UserRepository userRepository;
    private final BlockchainService blockchainService;
    private final CredentialService credentialService;
    private final AuditService auditService;

    /**
     * User submits a document for verification.
     * The document number is hashed immediately — never stored in plain text.
     */
    @Transactional
    public DocumentSubmission submitDocument(Long userId, DocumentSubmitRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Prevent duplicate pending submissions for same doc type
        if (submissionRepository.existsByUserIdAndDocumentTypeAndStatus(
                userId, request.getDocumentType(), DocumentSubmission.SubmissionStatus.PENDING)) {
            throw new RuntimeException(
                request.getDocumentType() + " verification is already pending review");
        }

        // Hash the document number — combine with userId for uniqueness
        String rawData = userId + "|" + request.getDocumentType()
                + "|" + request.getDocumentNumber().toUpperCase().trim();
        String documentHash = blockchainService.computeHash(rawData);

        // Mask the number — show only last 4 digits
        String num = request.getDocumentNumber().replaceAll("\\s+", "");
        String masked = "XXXX-XXXX-" + num.substring(Math.max(0, num.length() - 4));

        // Build additional info JSON
        String additionalInfo = String.format(
            "{\"dateOfBirth\":\"%s\",\"extra\":\"%s\"}",
            request.getDateOfBirth() != null ? request.getDateOfBirth() : "",
            request.getAdditionalInfo() != null ? request.getAdditionalInfo() : ""
        );

        DocumentSubmission submission = new DocumentSubmission();
        submission.setUser(user);
        submission.setDocumentType(request.getDocumentType());
        submission.setDocumentName(request.getDocumentName());
        submission.setDocumentHash(documentHash);
        submission.setMaskedNumber(masked);
        submission.setAdditionalInfo(additionalInfo);
        submission.setStatus(DocumentSubmission.SubmissionStatus.PENDING);

        DocumentSubmission saved = submissionRepository.save(submission);

        auditService.log("SUBMIT_DOCUMENT", user.getEmail(), String.valueOf(userId),
                documentHash, "SUCCESS",
                "Document submitted: " + request.getDocumentType(), null);

        log.info("Document submitted by user {} type {}", userId, request.getDocumentType());
        return saved;
    }

    /**
     * Admin approves a document submission and issues a blockchain credential.
     */
    @Transactional
    public DocumentSubmission approveSubmission(Long submissionId, String adminEmail,
                                                 String issuingAuthority) {
        DocumentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        if (submission.getStatus() != DocumentSubmission.SubmissionStatus.PENDING) {
            throw new RuntimeException("Submission is not in PENDING state");
        }

        // Issue blockchain credential
        IdentityCredential credential = credentialService.issueCredential(
                submission.getUser().getId(),
                submission.getDocumentType(),
                issuingAuthority,
                "Document: " + submission.getMaskedNumber(),
                null
        );

        submission.setStatus(DocumentSubmission.SubmissionStatus.APPROVED);
        submission.setCredentialHash(credential.getCredentialHash());
        submission.setReviewedBy(adminEmail);
        submission.setReviewedAt(LocalDateTime.now());
        submission.setReviewRemarks("Approved and issued on blockchain");

        DocumentSubmission saved = submissionRepository.save(submission);

        auditService.log("APPROVE_DOCUMENT", adminEmail,
                String.valueOf(submission.getUser().getId()),
                credential.getCredentialHash(), "SUCCESS",
                "Document approved: " + submission.getDocumentType(), null);

        return saved;
    }

    /**
     * Admin rejects a document submission.
     */
    @Transactional
    public DocumentSubmission rejectSubmission(Long submissionId, String adminEmail, String reason) {
        DocumentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        submission.setStatus(DocumentSubmission.SubmissionStatus.REJECTED);
        submission.setReviewedBy(adminEmail);
        submission.setReviewedAt(LocalDateTime.now());
        submission.setReviewRemarks(reason);

        DocumentSubmission saved = submissionRepository.save(submission);

        auditService.log("REJECT_DOCUMENT", adminEmail,
                String.valueOf(submission.getUser().getId()),
                null, "SUCCESS", "Document rejected: " + reason, null);

        return saved;
    }

    public List<DocumentSubmission> getUserSubmissions(Long userId) {
        return submissionRepository.findByUserIdOrderBySubmittedAtDesc(userId);
    }

    public List<DocumentSubmission> getPendingSubmissions() {
        return submissionRepository.findByStatus(DocumentSubmission.SubmissionStatus.PENDING);
    }

    public List<DocumentSubmission> getAllSubmissions() {
        return submissionRepository.findAll();
    }
}
