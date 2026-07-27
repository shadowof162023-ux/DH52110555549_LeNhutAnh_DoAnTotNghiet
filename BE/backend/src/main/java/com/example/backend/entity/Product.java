package com.example.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.util.List; // Nhớ import List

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

    @Column(name = "hinh_anh_dai_dien", columnDefinition = "LONGTEXT")
    private String hinhAnhDaiDien;

    // Liên kết nhiều sản phẩm thuộc về một danh mục (ManyToOne)
    @ManyToOne
    @JoinColumn(name = "MaDanhMuc", nullable = false)
    private Category category;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnoreProperties({"product", "hibernateLazyInitializer", "handler"})
    @JsonIgnore
    private List<ProductVariant> variants;
}