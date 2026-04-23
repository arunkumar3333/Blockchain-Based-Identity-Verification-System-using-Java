package com.blockchain.identity.repository;

import com.blockchain.identity.model.IdentityCredential;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IdentityCredentialRepository extends JpaRepository<IdentityCredential, Long> {
    List<IdentityCredential> findByUserId(Long userId);
    Optional<IdentityCredential> findByCredentialHash(String credentialHash);
    boolean existsByCredentialHash(String credentialHash);
    List<IdentityCredential> findByUserIdAndStatus(Long userId, IdentityCredential.CredentialStatus status);
}
