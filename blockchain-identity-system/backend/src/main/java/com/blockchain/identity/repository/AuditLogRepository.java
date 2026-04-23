package com.blockchain.identity.repository;

import com.blockchain.identity.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByPerformedByOrderByTimestampDesc(String performedBy);
    List<AuditLog> findByTargetUserIdOrderByTimestampDesc(String targetUserId);
    List<AuditLog> findAllByOrderByTimestampDesc();
}
