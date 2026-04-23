package com.blockchain.identity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DocumentSubmitRequest {

    @NotBlank(message = "Document type is required")
    private String documentType; // AADHAAR, PAN, DRIVING_LICENSE, VOTER_ID, PASSPORT

    @NotBlank(message = "Name on document is required")
    private String documentName;

    @NotBlank(message = "Document number is required")
    @Size(min = 4, max = 20, message = "Document number must be 4-20 characters")
    private String documentNumber; // Raw number — will be hashed, never stored

    private String dateOfBirth;

    private String additionalInfo; // Any extra details
}
