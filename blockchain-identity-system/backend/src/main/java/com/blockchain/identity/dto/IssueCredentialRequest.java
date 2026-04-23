package com.blockchain.identity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class IssueCredentialRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotBlank(message = "Credential type is required")
    private String credentialType;

    @NotBlank(message = "Issuing authority is required")
    private String issuedBy;

    private String metadata;

    private LocalDateTime expiresAt;
}
