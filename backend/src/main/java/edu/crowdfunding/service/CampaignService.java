package edu.crowdfunding.service;

import edu.crowdfunding.dto.*;
import edu.crowdfunding.model.*;
import edu.crowdfunding.repository.*;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CampaignService {
    private final CampaignRepository campaigns;
    private final DonationRepository donations;
    public CampaignService(CampaignRepository campaigns, DonationRepository donations) {
        this.campaigns = campaigns; this.donations = donations;
    }
    public List<CampaignResponse> allCampaigns() {
        return campaigns.findAll().stream().sorted((a,b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
            .map(CampaignResponse::from).toList();
    }
    public CampaignResponse getCampaign(Long id) { return CampaignResponse.from(requireCampaign(id)); }
    public CampaignResponse create(CreateCampaignRequest request) {
        if (!request.deadline().isAfter(LocalDateTime.now()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Deadline must be in the future");
        Campaign c = new Campaign(request.title().trim(), request.description().trim(),
            request.creatorAddress().trim(), request.targetAmount(), request.deadline());
        return CampaignResponse.from(campaigns.save(c));
    }
    @Transactional
    public DonationResponse donate(Long id, CreateDonationRequest request) {
        Campaign campaign = campaigns.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
        if (!LocalDateTime.now().isBefore(campaign.getDeadline()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Campaign deadline has passed");
        // DEMO ONLY: this stores a donation in H2. It does not validate a blockchain receipt or transfer funds.
        Donation donation = donations.save(new Donation(campaign, request.donorAddress().trim(),
            request.amount(), request.transactionHash().trim()));
        campaign.addRaisedAmount(request.amount());
        campaigns.save(campaign);
        return DonationResponse.from(donation);
    }
    public List<DonationResponse> donations(Long id) {
        if (!campaigns.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found");
        return donations.findByCampaign_IdOrderByCreatedAtDesc(id).stream().map(DonationResponse::from).toList();
    }
    private Campaign requireCampaign(Long id) {
        return campaigns.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
    }
}
