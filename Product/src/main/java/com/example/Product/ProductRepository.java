package com.example.Product;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/**
 * Spring Data JPA repository for Product with direct indexed queries
 * (avoids loading the entire table on every lookup).
 */
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByProductId(String productId);

    Optional<Product> findByNameIgnoreCase(String name);

    Optional<Product> findByBarcodeIgnoreCase(String barcode);
}