package com.blockchain.identity.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Registration only requires basic identity info.
 * Document details (ID, type, DOB) are optional at signup —
 * they can be added/verified later by an authority.
 */
@Data
public class RegisterRequest {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    // Optional at registration — filled in by authority during verification
    private String documentId;

    private String documentType;

    private String dateOfBirth;

    private String phoneNumber;

    private String address;
}
