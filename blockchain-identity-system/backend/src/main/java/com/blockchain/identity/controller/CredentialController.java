package com.blockchain.identity.controller;

import com.blockchain.identity.dto.ApiResponse;
import com.blockchain.identity.dto.IssueCredentialRequest;
import com.blockchain.identity.model.IdentityCredential;
import com.blockchain.identity.service.CredentialService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Manages credential issuance, retrieval, and revocation.
 */
@RestController
@RequestMapping("/credentials")
@RequiredArgsConstructor
public class CredentialController {

    private final CredentialService credentialService;

    /**
     * Issue a new credential (authority/admin only).
     */
    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUTHORITY')")
    public ResponseEntity<ApiResponse<IdentityCredential>> issueCredential(
            @Valid @RequestBody IssueCredentialRequest request,
            Authentication auth) {

        IdentityCredential credential = credentialService.issueCredential(
                request.getUserId(),
                request.getCredentialType(),
                request.getIssuedBy(),
                request.getMetadata(),
                request.getExpiresAt()
        );

        return ResponseEntity.ok(ApiResponse.success("Credential issued and recorded on blockchain", credential));
    }

    /**
     * Get all credentials for a specific user.
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<IdentityCredential>>> getUserCredentials(@PathVariable Long userId) {
        List<IdentityCredential> credentials = credentialService.getUserCredentials(userId);
        return ResponseEntity.ok(ApiResponse.success("Credentials retrieved", credentials));
    }

    /**
     * Revoke a credential (admin/authority only).
     */
    @PutMapping("/{credentialId}/revoke")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUTHORITY')")
    public ResponseEntity<ApiResponse<IdentityCredential>> revokeCredential(
            @PathVariable Long credentialId,
            Authentication auth) {

        IdentityCredential revoked = credentialService.revokeCredential(credentialId, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Credential revoked", revoked));
    }

    /**
     * Get credential details by hash.
     */
    @GetMapping("/hash/{hash}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<IdentityCredential>> getByHash(@PathVariable String hash) {
        return credentialService.findByHash(hash)
                .map(c -> ResponseEntity.ok(ApiResponse.success("Credential found", c)))
                .orElse(ResponseEntity.ok(ApiResponse.error("Credential not found")));
    }
}
