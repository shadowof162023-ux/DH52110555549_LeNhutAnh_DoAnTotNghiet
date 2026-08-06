package com.example.backend.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "ORDER_DETAIL")
@Data
public class OrderDetail {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaChiTietDonHang")
    private Integer maChiTietDonHang;

    // Ánh xạ quan hệ nhiều-một với Order thông qua cột MaDonHang
    @JsonBackReference
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaDonHang", nullable = false)
    private Order order;

    // Ánh xạ quan hệ nhiều-một với ProductVariant thông qua cột MaBienThe
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaBienThe", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "product"}) // Bỏ qua proxy và các quan hệ sâu hơn nếu không cần
    private ProductVariant productVariant;

    @Column(name = "SoLuong", nullable = false)
    private Integer soLuong;

    @Column(name = "GiaTaiThoidiemMua")
    private BigDecimal giaTaiThoidiemMua;
}