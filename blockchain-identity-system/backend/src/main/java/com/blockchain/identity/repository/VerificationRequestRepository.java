package com.blockchain.identity.repository;

import com.blockchain.identity.model.VerificationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VerificationRequestRepository extends JpaRepository<VerificationRequest, Long> {
    List<VerificationRequest> findByUserId(Long userId);
    List<VerificationRequest> findByStatus(VerificationRequest.RequestStatus status);
    List<VerificationRequest> findByRequestedBy(String requestedBy);
}
