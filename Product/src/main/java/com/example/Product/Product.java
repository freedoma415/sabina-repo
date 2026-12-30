package com.example.Product;



import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Product catalog entity persisted in MySQL.
 * Hibernate ddl-auto=update automatically adds the new metadata columns
 * (barcode, category, cost_price, expiry_date, batch_code) without wiping data.
 */
@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String productId;

    private String name;

    private double price;

    private int stock;

    // Unique barcode (blank values are normalized to NULL so multiple items without barcodes are allowed)
    @Column(unique = true)
    private String barcode;

    // "Electronics" or "Cosmetics"
    private String category = "Electronics";

    // Nullable wholesale cost price for accurate net profit & margin reporting
    @Column(name = "cost_price")
    private Double costPrice;

    // Cosmetics expiry date stored as YYYY-MM-DD (nullable)
    @Column(name = "expiry_date")
    private String expiryDate;

    // Cosmetics batch / lot code (nullable)
    @Column(name = "batch_code")
    private String batchCode;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProductId() {
        return productId;
    }

    public void setProductId(String productId) {
        this.productId = productId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }

    public String getBarcode() {
        return barcode;
    }

    public void setBarcode(String barcode) {
        this.barcode = barcode;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getCostPrice() {
        return costPrice;
    }

    public void setCostPrice(Double costPrice) {
        this.costPrice = costPrice;
    }

    public String getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(String expiryDate) {
        this.expiryDate = expiryDate;
    }

    public String getBatchCode() {
        return batchCode;
    }

    public void setBatchCode(String batchCode) {
        this.batchCode = batchCode;
    }
}