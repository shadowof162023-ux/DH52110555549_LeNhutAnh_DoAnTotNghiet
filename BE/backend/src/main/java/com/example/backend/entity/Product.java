package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "PRODUCT")
@Data // Tự động generate getter, setter từ Lombok
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaSanPham")
    private Integer maSanPham;

    @Column(name = "TenSanPham", nullable = false, length = 255)
    private String tenSanPham;

    @Column(name = "ThuongHieu", length = 100)
    private String thuongHieu;

    @Column(name = "MoTaChiTiet", columnDefinition = "TEXT")
    private String moTaChiTiet;

    @Column(name = "HinhAnhDaiDien", length = 255)
    private String hinhAnhDaiDien;

    // Liên kết nhiều sản phẩm thuộc về một danh mục (ManyToOne)
    @ManyToOne
    @JoinColumn(name = "MaDanhMuc", nullable = false)
    private Category category;
}