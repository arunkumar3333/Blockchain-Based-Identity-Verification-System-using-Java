package com.blockchain.identity.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "identity_credentials")
@Data
@NoArgsConstructor
public class IdentityCredential {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Only serialize safe user fields — break the circular reference
    @JsonIgnoreProperties({"credentials", "password", "hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "credential_hash", nullable = false, unique = true, length = 64)
    private String credentialHash;

    @Column(name = "credential_type", nullable = false, length = 100)
    private String credentialType;

    @Column(name = "issued_by", nullable = false)
    private String issuedBy;

    @Column(name = "block_hash", nullable = false, length = 64)
    private String blockHash;

    @Column(name = "previous_block_hash", length = 64)
    private String previousBlockHash;

    @Column(name = "block_index")
    private Long blockIndex;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CredentialStatus status = CredentialStatus.ACTIVE;

    @Column(name = "issued_at", nullable = false, updatable = false)
    private LocalDateTime issuedAt;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "revoked_at")
    private LocalDateTime revokedAt;

    @Column(columnDefinition = "TEXT")
    private String metadata;

    @PrePersist
    public void prePersist() {
        if (this.status == null)   this.status   = CredentialStatus.ACTIVE;
        if (this.issuedAt == null) this.issuedAt = LocalDateTime.now();
    }

    public enum CredentialStatus {
        ACTIVE, EXPIRED, REVOKED, SUSPENDED
    }
}
