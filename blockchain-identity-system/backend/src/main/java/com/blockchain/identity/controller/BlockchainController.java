package com.blockchain.identity.controller;

import com.blockchain.identity.dto.ApiResponse;
import com.blockchain.identity.model.Block;
import com.blockchain.identity.service.BlockchainService;
import com.blockchain.identity.service.CredentialService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Exposes blockchain ledger and verification endpoints.
 */
@RestController
@RequestMapping("/blockchain")
@RequiredArgsConstructor
public class BlockchainController {

    private final BlockchainService blockchainService;
    private final CredentialService credentialService;

    /**
     * Public endpoint: verify a credential hash against the blockchain.
     */
    @GetMapping("/verify")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyCredential(
            @RequestParam String hash,
            @RequestParam(defaultValue = "anonymous") String requestedBy) {

        CredentialService.VerificationResult result = credentialService.verifyCredential(hash, requestedBy);

        Map<String, Object> data = Map.of(
                "valid", result.valid(),
                "status", result.status(),
                "message", result.message(),
                "credential", result.credential() != null ? result.credential() : Map.of()
        );

        return ResponseEntity.ok(ApiResponse.success(result.message(), data));
    }

    /**
     * Returns the full blockchain ledger (admin only).
     */
    @GetMapping("/chain")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Block>>> getChain() {
        List<Block> chain = blockchainService.getFullChain();
        return ResponseEntity.ok(ApiResponse.success("Blockchain retrieved", chain));
    }

    /**
     * Validates the entire blockchain integrity.
     */
    @GetMapping("/validate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validateChain() {
        boolean valid = blockchainService.validateChain();
        Map<String, Object> result = Map.of(
                "chainValid", valid,
                "message", valid ? "Blockchain integrity verified" : "Blockchain integrity compromised!"
        );
        return ResponseEntity.ok(ApiResponse.success("Chain validation complete", result));
    }

    /**
     * Get a specific block by credential hash.
     */
    @GetMapping("/block")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Block>> getBlockByHash(@RequestParam String credentialHash) {
        return blockchainService.findBlockByCredentialHash(credentialHash)
                .map(block -> ResponseEntity.ok(ApiResponse.success("Block found", block)))
                .orElse(ResponseEntity.ok(ApiResponse.error("Block not found")));
    }
}
