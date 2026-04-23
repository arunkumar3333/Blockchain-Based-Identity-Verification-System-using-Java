package com.blockchain.identity.controller;

import com.blockchain.identity.dto.ApiResponse;
import com.blockchain.identity.dto.DocumentSubmitRequest;
import com.blockchain.identity.model.DocumentSubmission;
import com.blockchain.identity.service.DocumentService;
import com.blockchain.identity.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;
    private final UserService userService;

    /**
     * User submits a document for verification.
     */
    @PostMapping("/submit")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<DocumentSubmission>> submitDocument(
            @Valid @RequestBody DocumentSubmitRequest request,
            Authentication auth) {

        Long userId = userService.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();

        DocumentSubmission submission = documentService.submitDocument(userId, request);
        return ResponseEntity.ok(ApiResponse.success(
                "Document submitted for verification. Awaiting admin review.", submission));
    }

    /**
     * User views their own document submissions.
     */
    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<DocumentSubmission>>> getMySubmissions(Authentication auth) {
        Long userId = userService.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();

        List<DocumentSubmission> submissions = documentService.getUserSubmissions(userId);
        return ResponseEntity.ok(ApiResponse.success("Submissions retrieved", submissions));
    }

    /**
     * Admin: get all pending document submissions.
     */
    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUTHORITY')")
    public ResponseEntity<ApiResponse<List<DocumentSubmission>>> getPendingSubmissions() {
        return ResponseEntity.ok(ApiResponse.success("Pending submissions",
                documentService.getPendingSubmissions()));
    }

    /**
     * Admin: get all submissions.
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUTHORITY')")
    public ResponseEntity<ApiResponse<List<DocumentSubmission>>> getAllSubmissions() {
        return ResponseEntity.ok(ApiResponse.success("All submissions",
                documentService.getAllSubmissions()));
    }

    /**
     * Admin: approve a submission and issue blockchain credential.
     */
    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUTHORITY')")
    public ResponseEntity<ApiResponse<DocumentSubmission>> approveSubmission(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {

        String authority = body.getOrDefault("issuingAuthority", "BlockchainID Authority");
        DocumentSubmission result = documentService.approveSubmission(id, auth.getName(), authority);
        return ResponseEntity.ok(ApiResponse.success(
                "Document approved and credential issued on blockchain!", result));
    }

    /**
     * Admin: reject a submission.
     */
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUTHORITY')")
    public ResponseEntity<ApiResponse<DocumentSubmission>> rejectSubmission(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {

        String reason = body.getOrDefault("reason", "Document could not be verified");
        DocumentSubmission result = documentService.rejectSubmission(id, auth.getName(), reason);
        return ResponseEntity.ok(ApiResponse.success("Submission rejected", result));
    }
}
