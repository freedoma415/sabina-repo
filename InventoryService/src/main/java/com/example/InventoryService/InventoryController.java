package com.example.InventoryService;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for /api/inventory (CORS handled by ApiGateway).
 * Separates sales (/deduct), supplier restocks & write-offs (/add),
 * and customer voids/returns (/return) so every counter stays accurate.
 */
@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    @Autowired
    private InventoryRepository repository;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    /**
     * Finds an existing inventory row by productId first, then by case-insensitive
     * productName.
     */
    private InventoryItem findExistingItem(String productId, String productName) {
        if (productId != null && !productId.isBlank()) {
            InventoryItem byId = repository.findById(productId.trim()).orElse(null);
            if (byId != null) {
                return byId;
            }
        }
        if (productName != null && !productName.isBlank()) {
            return repository.findFirstByProductNameIgnoreCase(productName.trim()).orElse(null);
        }
        return null;
    }

    /**
     * Safely broadcasts stock updates to Kafka without breaking offline mode if
     * Kafka is down.
     */
    private void broadcastStockUpdate(String productId, int stock) {
        try {
            String message = productId + ":" + stock;
            kafkaTemplate.send("inventory-sync-topic", message);
            System.out.println("📢 [KAFKA] Broadcasted stock update: " + message);
        } catch (Exception e) {
            System.out.println("ℹ️ [INVENTORY] Offline mode (Kafka skipped).");
        }
    }

    // Check if an item has enough stock (used by OrderService / health checks)
    @GetMapping("/{productId}")
    public boolean isInStock(
            @PathVariable String productId,
            @RequestParam(defaultValue = "1") int quantity) {
        InventoryItem item = findExistingItem(productId, null);
        return item != null && item.getStock() >= Math.max(1, quantity);
    }

    // Helper endpoint to fetch all current inventory rows
    @GetMapping("/all")
    public List<InventoryItem> getAllInventory() {
        return repository.findAll();
    }

    // Sell / checkout deduction: stock - qty, soldCount + qty
    @PostMapping("/deduct")
    @Transactional
    public boolean checkAndDeductStock(@RequestBody StockRequest request) {
        if (request == null || request.getQuantity() <= 0) {
            return false;
        }

        InventoryItem item = findExistingItem(request.getProductId(), request.getProductName());
        if (item == null) {
            return false;
        }

        if (request.getProductName() != null && !request.getProductName().isBlank()) {
            item.setProductName(request.getProductName().trim());
        }

        if (item.getStock() >= request.getQuantity()) {
            item.setStock(item.getStock() - request.getQuantity());
            item.setSoldCount(item.getSoldCount() + request.getQuantity());
            repository.save(item);

            broadcastStockUpdate(item.getProductId(), item.getStock());

            System.out.println("🧾 [INVENTORY] Sold " + request.getQuantity() + " of "
                    + item.getProductName() + " | In Stock: " + item.getStock()
                    + " | Total Sold: " + item.getSoldCount()
                    + " | Total Restocked: " + item.getRestockedCount()
                    + " | Total Returned: " + item.getReturnedCount());

            return true;
        }
        return false;
    }

    // Supplier restock (+qty -> stock + qty, restockedCount + qty) or
    // damaged/expired write-off (-qty -> stock clamped >= 0)
    @PostMapping("/add")
    @Transactional
    public ResponseEntity<InventoryItem> addStock(@RequestBody StockRequest request) {
        if (request == null || ((request.getProductId() == null || request.getProductId().isBlank())
                && (request.getProductName() == null || request.getProductName().isBlank()))) {
            return ResponseEntity.badRequest().build();
        }

        String resolvedId = (request.getProductId() != null && !request.getProductId().isBlank())
                ? request.getProductId().trim()
                : request.getProductName().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");

        InventoryItem item = findExistingItem(resolvedId, request.getProductName());
        if (item == null) {
            item = new InventoryItem(
                    resolvedId,
                    (request.getProductName() != null && !request.getProductName().isBlank())
                            ? request.getProductName().trim()
                            : resolvedId,
                    0);
        } else if (request.getProductName() != null && !request.getProductName().isBlank()) {
            item.setProductName(request.getProductName().trim());
        }

        int delta = request.getQuantity();
        item.setStock(Math.max(0, item.getStock() + delta));
        if (delta > 0) {
            item.setRestockedCount(item.getRestockedCount() + delta);
        }

        InventoryItem saved = repository.save(item);
        broadcastStockUpdate(saved.getProductId(), saved.getStock());

        System.out.println((delta >= 0 ? "📦 [INVENTORY] Restocked +" : "🗑️ [INVENTORY] Write-off ")
                + delta + " of " + saved.getProductName()
                + " | In Stock: " + saved.getStock()
                + " | Total Restocked: " + saved.getRestockedCount());

        return ResponseEntity.ok(saved);
    }

    // Customer Void / Return: stock + qty, soldCount - qty (clamped >= 0),
    // returnedCount + qty, restockedCount UNCHANGED
    @PostMapping("/return")
    @Transactional
    public ResponseEntity<InventoryItem> returnStock(@RequestBody StockRequest request) {
        if (request == null || Math.abs(request.getQuantity()) <= 0) {
            return ResponseEntity.badRequest().build();
        }

        int qty = Math.abs(request.getQuantity());
        String resolvedId = (request.getProductId() != null && !request.getProductId().isBlank())
                ? request.getProductId().trim()
                : (request.getProductName() != null
                        ? request.getProductName().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-")
                                .replaceAll("^-|-$", "")
                        : "");

        if (resolvedId.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        InventoryItem item = findExistingItem(resolvedId, request.getProductName());
        if (item == null) {
            item = new InventoryItem(
                    resolvedId,
                    (request.getProductName() != null && !request.getProductName().isBlank())
                            ? request.getProductName().trim()
                            : resolvedId,
                    0);
        } else if (request.getProductName() != null && !request.getProductName().isBlank()) {
            item.setProductName(request.getProductName().trim());
        }

        item.setStock(item.getStock() + qty);
        item.setSoldCount(Math.max(0, item.getSoldCount() - qty));
        item.setReturnedCount(item.getReturnedCount() + qty);
        // Intentionally leaves restockedCount unchanged

        InventoryItem saved = repository.save(item);
        broadcastStockUpdate(saved.getProductId(), saved.getStock());

        System.out.println("↩️ [INVENTORY] Returned/Voided " + qty + " of " + saved.getProductName()
                + " | In Stock: " + saved.getStock()
                + " | Total Sold: " + saved.getSoldCount()
                + " | Total Restocked: " + saved.getRestockedCount()
                + " | Total Returned: " + saved.getReturnedCount());

        return ResponseEntity.ok(saved);
    }

    // Delete inventory record when an Admin permanently removes a product
    @DeleteMapping("/{productId}")
    @Transactional
    public ResponseEntity<Void> deleteInventory(@PathVariable String productId) {
        InventoryItem existing = findExistingItem(productId, null);
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }
        repository.delete(existing);
        return ResponseEntity.noContent().build();
    }

    public static class StockRequest {
        private String productId;
        private String productName;
        private int quantity;

        public String getProductId() {
            return productId;
        }

        public void setProductId(String productId) {
            this.productId = productId;
        }

        public String getProductName() {
            return productName;
        }

        public void setProductName(String productName) {
            this.productName = productName;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }
    }
}