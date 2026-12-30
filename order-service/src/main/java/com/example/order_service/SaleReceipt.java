package com.example.order_service;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Full cash-counter receipt persisted in MySQL (sale_receipts +
 * sale_receipt_items).
 * Stores cashier, line items, cost snapshots, discounts, cash received, change
 * due, and voided flag
 * so Backup-Sabina-DB.bat captures 100% of shop sales history.
 */
@Entity
@Table(name = "sale_receipts")
public class SaleReceipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "receipt_no", unique = true, nullable = false)
    private String receiptNo;

    @Column(name = "sale_timestamp")
    private String timestamp;

    @Column(name = "local_date")
    private String localDate;

    @Column(name = "display_time")
    private String displayTime;

    @Column(name = "cashier")
    private String cashier;

    private double subtotal;

    private double discount;

    private double total;

    @Column(name = "cash_received")
    private double cashReceived;

    // Column named change_due because "change" is a reserved keyword in MySQL;
    // serialized as "change" for the UI.
    @Column(name = "change_due")
    @JsonProperty("change")
    private double changeDue;

    private boolean voided = false;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "sale_receipt_items", joinColumns = @JoinColumn(name = "receipt_id"))
    private List<SaleReceiptItem> items = new ArrayList<>();

    public SaleReceipt() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getReceiptNo() {
        return receiptNo;
    }

    public void setReceiptNo(String receiptNo) {
        this.receiptNo = receiptNo;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public String getLocalDate() {
        return localDate;
    }

    public void setLocalDate(String localDate) {
        this.localDate = localDate;
    }

    public String getDisplayTime() {
        return displayTime;
    }

    public void setDisplayTime(String displayTime) {
        this.displayTime = displayTime;
    }

    public String getCashier() {
        return cashier;
    }

    public void setCashier(String cashier) {
        this.cashier = cashier;
    }

    public double getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(double subtotal) {
        this.subtotal = subtotal;
    }

    public double getDiscount() {
        return discount;
    }

    public void setDiscount(double discount) {
        this.discount = discount;
    }

    public double getTotal() {
        return total;
    }

    public void setTotal(double total) {
        this.total = total;
    }

    public double getCashReceived() {
        return cashReceived;
    }

    public void setCashReceived(double cashReceived) {
        this.cashReceived = cashReceived;
    }

    @JsonProperty("change")
    public double getChangeDue() {
        return changeDue;
    }

    @JsonProperty("change")
    public void setChangeDue(double changeDue) {
        this.changeDue = changeDue;
    }

    public boolean isVoided() {
        return voided;
    }

    public void setVoided(boolean voided) {
        this.voided = voided;
    }

    public List<SaleReceiptItem> getItems() {
        return items;
    }

    public void setItems(List<SaleReceiptItem> items) {
        this.items = (items == null) ? new ArrayList<>() : items;
    }

    /**
     * Embeddable line item stored in sale_receipt_items, capturing a permanent
     * snapshot of unit price and wholesale cost at the time of sale.
     */
    @Embeddable
    public static class SaleReceiptItem {

        private String pid;

        @Column(name = "item_name")
        private String name;

        private int quantity;

        private double price;

        @Column(name = "cost_price")
        private Double costPrice;

        private String category;

        public SaleReceiptItem() {
        }

        public String getPid() {
            return pid;
        }

        public void setPid(String pid) {
            this.pid = pid;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }

        public double getPrice() {
            return price;
        }

        public void setPrice(double price) {
            this.price = price;
        }

        public Double getCostPrice() {
            return costPrice;
        }

        public void setCostPrice(Double costPrice) {
            this.costPrice = costPrice;
        }

        public String getCategory() {
            return category;
        }

        public void setCategory(String category) {
            this.category = category;
        }
    }
}