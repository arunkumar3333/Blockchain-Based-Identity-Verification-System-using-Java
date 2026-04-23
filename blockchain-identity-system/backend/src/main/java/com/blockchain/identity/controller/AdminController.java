package com.blockchain.identity.controller;

import com.blockchain.identity.dto.ApiResponse;
import com.blockchain.identity.model.AuditLog;
import com.blockchain.identity.model.User;
import com.blockchain.identity.service.AuditService;
import com.blockchain.identity.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Admin panel endpoints for user management and audit trail.
 */
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;
    private final AuditService auditService;

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success("Users retrieved", userService.getAllUsers()));
    }

    @GetMapping("/users/pending")
    public ResponseEntity<ApiResponse<List<User>>> getPendingUsers() {
        return ResponseEntity.ok(ApiResponse.success("Pending users retrieved", userService.getPendingUsers()));
    }

    @PutMapping("/users/{userId}/approve")
    public ResponseEntity<ApiResponse<User>> approveUser(
            @PathVariable Long userId, Authentication auth) {
        User user = userService.approveUser(userId, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("User approved", user));
    }

    @PutMapping("/users/{userId}/reject")
    public ResponseEntity<ApiResponse<User>> rejectUser(
            @PathVariable Long userId,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String reason = body.getOrDefault("reason", "No reason provided");
        User user = userService.rejectUser(userId, auth.getName(), reason);
        return ResponseEntity.ok(ApiResponse.success("User rejected", user));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs() {
        return ResponseEntity.ok(ApiResponse.success("Audit logs retrieved", auditService.getAllLogs()));
    }

    @GetMapping("/audit-logs/user/{userId}")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogsByUser(@PathVariable String userId) {
        return ResponseEntity.ok(ApiResponse.success("Audit logs retrieved",
                auditService.getLogsByTargetUser(userId)));
    }
}
