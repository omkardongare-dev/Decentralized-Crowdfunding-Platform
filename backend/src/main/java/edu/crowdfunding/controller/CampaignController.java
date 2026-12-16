package edu.crowdfunding.controller;

import edu.crowdfunding.dto.*;
import edu.crowdfunding.service.CampaignService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CampaignController {
    private final CampaignService service;
    public CampaignController(CampaignService service) { this.service = service; }

    @GetMapping("/health")
    public java.util.Map<String, String> health() { return java.util.Map.of("status", "UP"); }

    @GetMapping("/campaigns")
    public List<CampaignResponse> all() { return service.allCampaigns(); }

    @GetMapping("/campaigns/{id}")
    public CampaignResponse one(@PathVariable Long id) { return service.getCampaign(id); }

    @PostMapping("/campaigns")
    @ResponseStatus(HttpStatus.CREATED)
    public CampaignResponse create(@Valid @RequestBody CreateCampaignRequest request) { return service.create(request); }

    @PostMapping("/campaigns/{id}/donations")
    @ResponseStatus(HttpStatus.CREATED)
    public DonationResponse donate(@PathVariable Long id, @Valid @RequestBody CreateDonationRequest request) {
        return service.donate(id, request);
    }

    @GetMapping("/campaigns/{id}/donations")
    public List<DonationResponse> donations(@PathVariable Long id) { return service.donations(id); }
}
