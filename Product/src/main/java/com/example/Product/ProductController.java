package com.example.Product;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * REST controller for /api/products.
 * Persists product pricing, stock, category, costPrice, barcode, expiryDate,
 * and batchCode in MySQL.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductRepository repository;

    /**
     * Generates a consistent, deterministic productId slug from the product name.
     */
    private String toConsistentProductId(String name) {
        if (name == null || name.isBlank()) {
            return "item-" + System.currentTimeMillis();
        }
        String slug = name.trim().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        return slug.isEmpty() ? "item-" + System.currentTimeMillis() : slug;
    }

    /**
     * Normalizes optional text fields: trims whitespace and turns blanks into NULL
     * (safe for UNIQUE barcode).
     */
    private String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /** Normalizes category to "Cosmetics" or "Electronics". */
    private String normalizeCategory(String category) {
        if (category != null && category.trim().equalsIgnoreCase("Cosmetics")) {
            return "Cosmetics";
        }
        return "Electronics";
    }

    /**
     * Matches either String productId (from UI/Inventory) or numeric Long database
     * ID.
     */
    private Optional<Product> findByProductIdOrId(String key) {
        Optional<Product> byProductId = repository.findByProductId(key);
        if (byProductId.isPresent()) {
            return byProductId;
        }
        try {
            return repository.findById(Long.parseLong(key));
        } catch (NumberFormatException e) {
            return Optional.empty();
        }
    }

    /** Checks whether a barcode is already claimed by a different product row. */
    private Optional<Product> findConflictingBarcode(String normalizedBarcode, Long currentId) {
        if (normalizedBarcode == null) {
            return Optional.empty();
        }
        return repository.findByBarcodeIgnoreCase(normalizedBarcode)
                .filter(other -> currentId == null || !other.getId().equals(currentId));
    }

    /** Applies all normalized metadata fields onto a Product entity. */
    private void applyMetadata(Product target, Product source, String normalizedBarcode) {
        String resolvedCategory = normalizeCategory(source.getCategory());
        target.setCategory(resolvedCategory);
        target.setCostPrice(source.getCostPrice());
        target.setBarcode(normalizedBarcode);

        if ("Cosmetics".equals(resolvedCategory)) {
            target.setExpiryDate(normalizeOptional(source.getExpiryDate()));
            target.setBatchCode(normalizeOptional(source.getBatchCode()));
        } else {
            target.setExpiryDate(null);
            target.setBatchCode(null);
        }
    }

    // GET ALL: Fetch all products (with metadata) for the UI catalog
    @GetMapping
    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    // GET BY BARCODE: Fast lookup for barcode scanner integrations
    @GetMapping("/barcode/{barcode}")
    public ResponseEntity<Product> getByBarcode(@PathVariable String barcode) {
        String normalized = normalizeOptional(barcode);
        if (normalized == null) {
            return ResponseEntity.badRequest().build();
        }
        return repository.findByBarcodeIgnoreCase(normalized)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ADD (POST): Create a new item (or update an existing item with the same name)
    @PostMapping
    public ResponseEntity<?> addProduct(@RequestBody Product product) {
        String trimmedName = normalizeOptional(product.getName());
        if (trimmedName == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Product name is required."));
        }
        String normalizedBarcode = normalizeOptional(product.getBarcode());

        Optional<Product> existingByName = repository.findByNameIgnoreCase(trimmedName);
        if (existingByName.isPresent()) {
            Product existing = existingByName.get();
            Optional<Product> barcodeConflict = findConflictingBarcode(normalizedBarcode, existing.getId());
            if (barcodeConflict.isPresent()) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "Barcode is already assigned to " + barcodeConflict.get().getName()));
            }
            existing.setPrice(product.getPrice());
            applyMetadata(existing, product, normalizedBarcode);
            return ResponseEntity.ok(repository.save(existing));
        }

        Optional<Product> barcodeConflict = findConflictingBarcode(normalizedBarcode, null);
        if (barcodeConflict.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Barcode is already assigned to " + barcodeConflict.get().getName()));
        }

        product.setName(trimmedName);
        product.setProductId(toConsistentProductId(trimmedName));
        product.setStock(Math.max(0, product.getStock()));
        applyMetadata(product, product, normalizedBarcode);

        return ResponseEntity.ok(repository.save(product));
    }

    // UPDATE (PUT): Edit an existing product's name, price, category, costPrice,
    // expiryDate, batchCode, and barcode
    @PutMapping("/{productId}")
    public ResponseEntity<?> updateProduct(
            @PathVariable String productId,
            @RequestBody Product updatedData) {

        Optional<Product> found = findByProductIdOrId(productId);
        if (found.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Product existing = found.get();
        String normalizedBarcode = normalizeOptional(updatedData.getBarcode());

        Optional<Product> barcodeConflict = findConflictingBarcode(normalizedBarcode, existing.getId());
        if (barcodeConflict.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Barcode is already assigned to " + barcodeConflict.get().getName()));
        }

        String trimmedName = normalizeOptional(updatedData.getName());
        if (trimmedName != null) {
            existing.setName(trimmedName);
        }
        existing.setPrice(updatedData.getPrice());
        applyMetadata(existing, updatedData, normalizedBarcode);

        return ResponseEntity.ok(repository.save(existing));
    }

    // SYNC STOCK (PUT): Keep products.stock aligned with live InventoryService
    // stock
    @PutMapping("/{productId}/stock")
    public ResponseEntity<Product> syncProductStock(
            @PathVariable String productId,
            @RequestBody Map<String, Object> body) {

        Optional<Product> found = findByProductIdOrId(productId);
        if (found.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Object raw = body != null && body.containsKey("stock")
                ? body.get("stock")
                : (body != null ? body.get("quantity") : null);
        if (raw == null) {
            return ResponseEntity.badRequest().build();
        }

        int nextStock;
        try {
            nextStock = (raw instanceof Number)
                    ? Math.max(0, ((Number) raw).intValue())
                    : Math.max(0, Integer.parseInt(String.valueOf(raw).trim()));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().build();
        }

        Product existing = found.get();
        existing.setStock(nextStock);
        return ResponseEntity.ok(repository.save(existing));
    }

    // DELETE ONE: Remove a single item from the catalog
    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> deleteProduct(@PathVariable String productId) {
        return findByProductIdOrId(productId)
                .map(existing -> {
                    repository.delete(existing);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}