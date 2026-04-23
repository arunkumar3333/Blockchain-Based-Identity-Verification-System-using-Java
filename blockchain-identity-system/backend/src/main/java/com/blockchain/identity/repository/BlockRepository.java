package com.blockchain.identity.repository;

import com.blockchain.identity.model.Block;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BlockRepository extends JpaRepository<Block, Long> {
    Optional<Block> findTopByOrderByBlockIndexDesc();
    Optional<Block> findByBlockHash(String blockHash);
    Optional<Block> findByCredentialHash(String credentialHash);
    boolean existsByCredentialHash(String credentialHash);
}
