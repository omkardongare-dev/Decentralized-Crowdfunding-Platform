package edu.crowdfunding.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CreateCampaignRequest(
    @NotBlank @Size(max = 120) String title,
    @NotBlank @Size(max = 3000) String description,
    @NotBlank @Size(max = 64) String creatorAddress,
    @NotNull @DecimalMin(value = "0.00000001") BigDecimal targetAmount,
    @NotNull LocalDateTime deadline
) {}
