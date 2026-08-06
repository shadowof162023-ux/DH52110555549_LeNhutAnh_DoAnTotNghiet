package com.example.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "product_variant")
@Data
public class ProductVariant {

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_bien_the")
    private Integer maBienThe;

    @Column(name = "sku", length = 50)
    private String sku;

    @Column(name = "mauSac", length = 50)
    private String mauSac;

    @Column(name = "dungLuong", length = 50)
    private String dungLuong;

    @Column(name = "gia_ban", precision = 15, scale = 2)
    private BigDecimal giaBan;

    // Chứa thoải mái chuỗi Base64 hoặc URL hình ảnh
    @Column(name = "hinh_anh", columnDefinition = "TEXT")
    private String hinhAnh;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ma_san_pham", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "productVariants"})
    private Product product;

    // Quan hệ 1-nhiều với bảng thuộc tính động (VariantAttribute)
    @OneToMany(mappedBy = "variant", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"variant"})
    private List<VariantAttribute> attributes;
}