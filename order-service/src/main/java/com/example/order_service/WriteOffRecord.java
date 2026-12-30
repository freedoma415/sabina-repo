package com.example.order_service;

import jakarta.persistence.*;

/**
 * Damaged / expired / lost stock write-off log persisted in MySQL
 * (write_off_records).
 * Separated from cash sales so losses are tracked accurately without inflating
 * cash revenue.
 */
@Entity
@Table(name = "write_off_records")
public class WriteOffRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Optional client-generated ID (e.g., "wo-17355...") to prevent duplicates
    // during localStorage migration
    @Column(name = "client_id", unique = true)
    private String clientId;

    @Column(name = "iso_date")
    private String isoDate;

    @Column(name = "recorded_at")
    private String timestamp;

    @Column(name = "product_id")
    private String productId;

    @Column(name = "product_name", nullable = false)
    private String productName;

    private int qty;

    private String reason;

    @Column(name = "cost_loss")
    private double costLoss;

    @Column(name = "recorded_by")
    private String recordedBy;

    public WriteOffRecord() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getClientId() {
        return clientId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    public String getIsoDate() {
        return isoDate;
    }

    public void setIsoDate(String isoDate) {
        this.isoDate = isoDate;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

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

    public int getQty() {
        return qty;
    }

    public void setQty(int qty) {
        this.qty = qty;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public double getCostLoss() {
        return costLoss;
    }

    public void setCostLoss(double costLoss) {
        this.costLoss = costLoss;
    }

    public String getRecordedBy() {
        return recordedBy;
    }

    public void setRecordedBy(String recordedBy) {
        this.recordedBy = recordedBy;
    }
}