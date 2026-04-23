package com.blockchain.identity.service;

import com.blockchain.identity.model.AuditLog;
import com.blockchain.identity.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service for recording and retrieving audit trail entries.
 */
@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditLog log(String action, String performedBy, String targetUserId,
                        String credentialHash, String result, String details, String ipAddress) {
        AuditLog entry = new AuditLog();
        entry.setAction(action);
        entry.setPerformedBy(performedBy);
        entry.setTargetUserId(targetUserId);
        entry.setCredentialHash(credentialHash);
        entry.setResult(result);
        entry.setDetails(details);
        entry.setIpAddress(ipAddress);
        return auditLogRepository.save(entry);
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }

    public List<AuditLog> getLogsByUser(String email) {
        return auditLogRepository.findByPerformedByOrderByTimestampDesc(email);
    }

    public List<AuditLog> getLogsByTargetUser(String userId) {
        return auditLogRepository.findByTargetUserIdOrderByTimestampDesc(userId);
    }
}
