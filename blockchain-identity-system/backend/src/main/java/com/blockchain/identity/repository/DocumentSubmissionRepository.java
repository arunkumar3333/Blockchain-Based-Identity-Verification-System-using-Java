package com.blockchain.identity.repository;

import com.blockchain.identity.model.DocumentSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentSubmissionRepository extends JpaRepository<DocumentSubmission, Long> {
    List<DocumentSubmission> findByUserId(Long userId);
    List<DocumentSubmission> findByStatus(DocumentSubmission.SubmissionStatus status);
    List<DocumentSubmission> findByUserIdOrderBySubmittedAtDesc(Long userId);
    boolean existsByUserIdAndDocumentTypeAndStatus(
        Long userId, String documentType, DocumentSubmission.SubmissionStatus status);
}
