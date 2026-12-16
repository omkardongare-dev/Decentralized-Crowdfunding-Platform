package edu.crowdfunding.dto;

import edu.crowdfunding.model.Donation;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DonationResponse(Long id, Long campaignId, String donorAddress, BigDecimal amount,
    String transactionHash, LocalDateTime createdAt) {
    public static DonationResponse from(Donation d) {
        return new DonationResponse(d.getId(), d.getCampaignId(), d.getDonorAddress(), d.getAmount(),
            d.getTransactionHash(), d.getCreatedAt());
    }
}
