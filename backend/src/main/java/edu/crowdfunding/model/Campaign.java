package edu.crowdfunding.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "campaigns")
public class Campaign {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String title;
    @Column(nullable = false, length = 3000)
    private String description;
    @Column(nullable = false, length = 64)
    private String creatorAddress;
    @Column(nullable = false, precision = 19, scale = 8)
    private BigDecimal targetAmount;
    @Column(nullable = false, precision = 19, scale = 8)
    private BigDecimal raisedAmount = BigDecimal.ZERO;
    @Column(nullable = false)
    private LocalDateTime deadline;
    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected Campaign() {}
    public Campaign(String title, String description, String creatorAddress, BigDecimal targetAmount, LocalDateTime deadline) {
        this.title = title; this.description = description; this.creatorAddress = creatorAddress;
        this.targetAmount = targetAmount; this.deadline = deadline; this.raisedAmount = BigDecimal.ZERO;
        this.createdAt = LocalDateTime.now();
    }
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getCreatorAddress() { return creatorAddress; }
    public BigDecimal getTargetAmount() { return targetAmount; }
    public BigDecimal getRaisedAmount() { return raisedAmount; }
    public LocalDateTime getDeadline() { return deadline; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void addRaisedAmount(BigDecimal amount) { this.raisedAmount = this.raisedAmount.add(amount); }
    public String getStatus() {
        if (LocalDateTime.now().isBefore(deadline)) return "ACTIVE";
        return raisedAmount.compareTo(targetAmount) >= 0 ? "SUCCESSFUL" : "FAILED";
    }
}
