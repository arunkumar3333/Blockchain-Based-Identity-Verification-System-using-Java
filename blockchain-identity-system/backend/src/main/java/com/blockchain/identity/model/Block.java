package com.blockchain.identity.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "blockchain_blocks")
@Data
@NoArgsConstructor
public class Block {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "block_index", nullable = false, unique = true)
    private Long blockIndex;

    @Column(name = "block_hash", nullable = false, unique = true, length = 64)
    private String blockHash;

    @Column(name = "previous_hash", nullable = false, length = 64)
    private String previousHash;

    @Column(name = "credential_hash", nullable = false, length = 64)
    private String credentialHash;

    @Column(name = "data_payload", nullable = false, columnDefinition = "TEXT")
    private String dataPayload;

    @Column(nullable = false)
    private Long nonce = 0L;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(name = "merkle_root", nullable = false, length = 64)
    private String merkleRoot;

    @Column(name = "is_genesis", nullable = false)
    private Boolean isGenesis = false;

    @PrePersist
    public void prePersist() {
        if (this.nonce == null)     this.nonce     = 0L;
        if (this.timestamp == null) this.timestamp = LocalDateTime.now();
        if (this.isGenesis == null) this.isGenesis = false;
    }
}
