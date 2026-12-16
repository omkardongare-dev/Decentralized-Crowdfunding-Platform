package edu.crowdfunding.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CreateDonationRequest(
    @NotBlank @Size(max = 64) String donorAddress,
    @NotNull @DecimalMin(value = "0.00000001") BigDecimal amount,
    @NotBlank @Size(max = 100) String transactionHash
) {}
