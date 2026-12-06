package com.ccm.config;

import com.ccm.model.Product;
import com.ccm.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ProductDataSeeder {

    @Bean
    CommandLineRunner seedProducts(ProductRepository productRepository) {
        return args -> {
            seedIfMissing(productRepository,
                    "CCM",
                    "CCM Portal",
                    "Core identity, shared UI & portal",
                    "/",
                    "🏠",
                    1);
            seedIfMissing(productRepository,
                    "HEALTHCHECK",
                    "HealthChecker",
                    "Container & image health monitoring",
                    "/healthchecker/",
                    "🩺",
                    2);
            seedIfMissing(productRepository,
                    "SUBSCRIPTION",
                    "Subscriptions",
                    "Event rules & notification templates",
                    "/subscription/",
                    "🔔",
                    3);
        };
    }

    private void seedIfMissing(
            ProductRepository repo,
            String code,
            String name,
            String description,
            String baseUrl,
            String icon,
            int order) {
        if (repo.findByCode(code).isEmpty()) {
            repo.save(new Product(code, name, description, baseUrl, icon, true, order));
        }
    }
}
