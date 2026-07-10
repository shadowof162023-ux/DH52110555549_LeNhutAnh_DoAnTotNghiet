package com.example.backend.entity;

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

    @Column(name = "MaDonHang", nullable = false)
    private Integer maDonHang;

    @Column(name = "MaBienThe", nullable = false)
    private Integer maBienThe;

    @Column(name = "SoLuong", nullable = false)
    private Integer soLuong;

    @Column(name = "GiaTaiThoidiemMua")
    private BigDecimal giaTaiThoidiemMua; // Lưu giá lúc mua phòng trường hợp sau này sản phẩm tăng/giảm giá
}