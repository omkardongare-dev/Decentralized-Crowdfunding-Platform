package edu.crowdfunding.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "donations")
public class Donation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "campaign_id", nullable = false)
    private Campaign campaign;
    @Column(nullable = false, length = 64)
    private String donorAddress;
    @Column(nullable = false, precision = 19, scale = 8)
    private BigDecimal amount;
    @Column(nullable = false, length = 100)
    private String transactionHash;
    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected Donation() {}
    public Donation(Campaign campaign, String donorAddress, BigDecimal amount, String transactionHash) {
        this.campaign = campaign; this.donorAddress = donorAddress; this.amount = amount;
        this.transactionHash = transactionHash; this.createdAt = LocalDateTime.now();
    }
    public Long getId() { return id; }
    public Long getCampaignId() { return campaign.getId(); }
    public String getDonorAddress() { return donorAddress; }
    public BigDecimal getAmount() { return amount; }
    public String getTransactionHash() { return transactionHash; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
