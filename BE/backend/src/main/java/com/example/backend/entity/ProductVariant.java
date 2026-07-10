package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "PRODUCT_VARIANT")
@Data
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaBienThe")
    private Integer maBienThe;

    @Column(name = "MauSac", length = 50)
    private String mauSac;

    @Column(name = "DungLuong", length = 50)
    private String dungLuong;

    @Column(name = "GiaBan", precision = 15, scale = 2)
    private BigDecimal giaBan;

    @Column(name = "HinhAnhBienThe", length = 255)
    private String hinhAnhBienThe;

    // Nhiều biến thể thuộc về một Sản phẩm chính (Khóa ngoại MaSanPham)
    @ManyToOne
    @JoinColumn(name = "MaSanPham", nullable = false)
    private Product product;
}