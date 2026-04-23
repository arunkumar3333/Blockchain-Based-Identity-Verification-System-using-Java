package com.blockchain.identity.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Stores a user's document submission request.
 * The actual document number is hashed (SHA-256) before storage — never stored in plain text.
 * Admin reviews and issues a blockchain credential upon approval.
 */
@Entity
@Table(name = "document_submissions")
@Data
@NoArgsConstructor
public class DocumentSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnoreProperties({"credentials", "password", "hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Document type: AADHAAR, PAN, DRIVING_LICENSE, VOTER_ID, PASSPORT
    @Column(name = "document_type", nullable = false, length = 50)
    private String documentType;

    // Document holder's name as on the document
    @Column(name = "document_name", nullable = false)
    private String documentName;

    // SHA-256 hash of the document number — never store raw number
    @Column(name = "document_hash", nullable = false, length = 64)
    private String documentHash;

    // Last 4 digits only — for display/reference (e.g. "XXXX XXXX 1234")
    @Column(name = "masked_number", length = 20)
    private String maskedNumber;

    // Additional info: DOB, address, etc. stored as JSON
    @Column(name = "additional_info", columnDefinition = "TEXT")
    private String additionalInfo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SubmissionStatus status = SubmissionStatus.PENDING;

    // Set by admin when approved — links to the blockchain credential
    @Column(name = "credential_hash", length = 64)
    private String credentialHash;

    @Column(name = "reviewed_by")
    private String reviewedBy;

    @Column(name = "review_remarks", columnDefinition = "TEXT")
    private String reviewRemarks;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @PrePersist
    public void prePersist() {
        if (this.status == null)      this.status      = SubmissionStatus.PENDING;
        if (this.submittedAt == null) this.submittedAt = LocalDateTime.now();
    }

    public enum SubmissionStatus {
        PENDING,    // Submitted, awaiting admin review
        APPROVED,   // Admin approved, credential issued on blockchain
        REJECTED    // Admin rejected
    }
}
