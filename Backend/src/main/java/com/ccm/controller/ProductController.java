package com.ccm.controller;

import com.ccm.model.Product;
import com.ccm.repository.ProductRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public List<Product> getActiveProducts() {
        return productRepository.findByActiveTrueOrderByDisplayOrderAsc();
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        product.setCode(product.getCode().toUpperCase());
        return ResponseEntity.ok(productRepository.save(product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product updated) {
        return productRepository.findById(id)
                .map(existing -> {
                    existing.setCode(updated.getCode().toUpperCase());
                    existing.setName(updated.getName());
                    existing.setDescription(updated.getDescription());
                    existing.setBaseUrl(updated.getBaseUrl());
                    existing.setIcon(updated.getIcon());
                    existing.setActive(updated.isActive());
                    existing.setDisplayOrder(updated.getDisplayOrder());
                    return ResponseEntity.ok(productRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
