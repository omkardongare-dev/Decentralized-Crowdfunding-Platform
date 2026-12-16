package edu.crowdfunding.dto;

import edu.crowdfunding.model.Campaign;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CampaignResponse(Long id, String title, String description, String creatorAddress,
    BigDecimal targetAmount, BigDecimal raisedAmount, LocalDateTime deadline, LocalDateTime createdAt,
    String status, double progressPercent) {
    public static CampaignResponse from(Campaign c) {
        double progress = c.getRaisedAmount().multiply(BigDecimal.valueOf(100))
            .divide(c.getTargetAmount(), 2, java.math.RoundingMode.HALF_UP).doubleValue();
        return new CampaignResponse(c.getId(), c.getTitle(), c.getDescription(), c.getCreatorAddress(),
            c.getTargetAmount(), c.getRaisedAmount(), c.getDeadline(), c.getCreatedAt(),
            c.getStatus(), Math.min(progress, 100.0));
    }
}
