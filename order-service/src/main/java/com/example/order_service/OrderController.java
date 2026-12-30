package com.example.order_service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * REST controller for /api/orders (already routed through ApiGateway).
 * Exposes persistent cash receipts, receipt voids, and damaged/expired
 * write-offs in MySQL
 * without calling InventoryService again (preventing double stock deduction).
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository repository;

    @Autowired
    private SaleReceiptRepository receiptRepository;

    @Autowired
    private WriteOffRepository writeOffRepository;

    // -------------------------------------------------------------------------
    // Legacy simple orders endpoints (kept for backward compatibility)
    // -------------------------------------------------------------------------
    @GetMapping
    public List<Order> getAllOrders() {
        return repository.findAll();
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody Order order) {
        if (order.getProductName() == null || order.getProductName().isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        if (order.getQuantity() <= 0) {
            order.setQuantity(1);
        }
        if (order.getPaymentMethod() == null || order.getPaymentMethod().isBlank()) {
            order.setPaymentMethod("CASH");
        }
        if (order.getCreatedAt() == null) {
            order.setCreatedAt(LocalDateTime.now());
        }
        return ResponseEntity.ok(repository.save(order));
    }

    // -------------------------------------------------------------------------
    // Persistent Cash Receipts (/api/orders/receipts)
    // -------------------------------------------------------------------------
    @GetMapping("/receipts")
    public List<SaleReceipt> getAllReceipts() {
        return receiptRepository.findAllByOrderByIdDesc();
    }

    @PostMapping("/receipts")
    public ResponseEntity<SaleReceipt> saveReceipt(@RequestBody SaleReceipt receipt) {
        if (receipt.getReceiptNo() == null || receipt.getReceiptNo().isBlank()) {
            receipt.setReceiptNo("S-" + String.valueOf(System.currentTimeMillis()).substring(7));
        } else {
            receipt.setReceiptNo(receipt.getReceiptNo().trim());
        }

        // Idempotent save by receiptNo so syncing/retrying never creates duplicate
        // receipts
        Optional<SaleReceipt> existing = receiptRepository.findByReceiptNo(receipt.getReceiptNo());
        if (existing.isPresent()) {
            SaleReceipt current = existing.get();
            if (receipt.isVoided() && !current.isVoided()) {
                current.setVoided(true);
                return ResponseEntity.ok(receiptRepository.save(current));
            }
            return ResponseEntity.ok(current);
        }

        if (receipt.getTimestamp() == null || receipt.getTimestamp().isBlank()) {
            receipt.setTimestamp(LocalDateTime.now().toString());
        }
        if (receipt.getLocalDate() == null || receipt.getLocalDate().isBlank()) {
            receipt.setLocalDate(LocalDate.now().toString());
        }
        if (receipt.getDisplayTime() == null || receipt.getDisplayTime().isBlank()) {
            receipt.setDisplayTime(LocalDateTime.now().toString());
        }
        if (receipt.getCashier() == null || receipt.getCashier().isBlank()) {
            receipt.setCashier("Staff");
        }

        return ResponseEntity.ok(receiptRepository.save(receipt));
    }

    @PostMapping("/receipts/{receiptNo}/void")
    public ResponseEntity<SaleReceipt> voidReceipt(@PathVariable String receiptNo) {
        return receiptRepository.findByReceiptNo(receiptNo.trim())
                .map(receipt -> {
                    receipt.setVoided(true);
                    return ResponseEntity.ok(receiptRepository.save(receipt));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // -------------------------------------------------------------------------
    // Persistent Damaged / Expired Write-Offs (/api/orders/writeoffs)
    // -------------------------------------------------------------------------
    @GetMapping("/writeoffs")
    public List<WriteOffRecord> getAllWriteOffs() {
        return writeOffRepository.findAllByOrderByIdDesc();
    }

    @PostMapping("/writeoffs")
    public ResponseEntity<WriteOffRecord> saveWriteOff(@RequestBody WriteOffRecord record) {
        if (record.getProductName() == null || record.getProductName().isBlank() || record.getQty() <= 0) {
            return ResponseEntity.badRequest().build();
        }

        // Normalize blank clientId to NULL and skip duplicates during migration
        if (record.getClientId() != null && record.getClientId().isBlank()) {
            record.setClientId(null);
        }
        if (record.getClientId() != null) {
            Optional<WriteOffRecord> existing = writeOffRepository.findByClientId(record.getClientId());
            if (existing.isPresent()) {
                return ResponseEntity.ok(existing.get());
            }
        }

        if (record.getIsoDate() == null || record.getIsoDate().isBlank()) {
            record.setIsoDate(LocalDate.now().toString());
        }
        if (record.getTimestamp() == null || record.getTimestamp().isBlank()) {
            record.setTimestamp(LocalDateTime.now().toString());
        }
        if (record.getReason() == null || record.getReason().isBlank()) {
            record.setReason("Damaged");
        }

        return ResponseEntity.ok(writeOffRepository.save(record));
    }
}