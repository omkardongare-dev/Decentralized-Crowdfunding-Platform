package edu.crowdfunding.config;

import edu.crowdfunding.model.Campaign;
import edu.crowdfunding.repository.CampaignRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedDemoCampaigns(CampaignRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.save(new Campaign("Community Library", "Help a neighborhood build a small library with books, desks, and study resources.",
                    "0x1234567890123456789012345678901234567890", new BigDecimal("5.0"), LocalDateTime.now().plusDays(20)));
                repository.save(new Campaign("Clean Water Initiative", "Support water filters and safe drinking-water access for a local community.",
                    "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd", new BigDecimal("8.0"), LocalDateTime.now().plusDays(35)));
                repository.save(new Campaign("Student Innovation Lab", "Raise funds for low-cost electronics kits and shared project equipment.",
                    "0x9876543210987654321098765432109876543210", new BigDecimal("3.5"), LocalDateTime.now().plusDays(14)));
            }
        };
    }
}
