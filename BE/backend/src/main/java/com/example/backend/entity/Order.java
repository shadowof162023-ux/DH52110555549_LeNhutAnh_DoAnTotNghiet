package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "ORDERS") // Đổi thành ORDERS vì ORDER là từ khóa trùng trong SQL
@Data
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaDonHang")
    private Integer maDonHang;

    @Column(name = "MaTaiKhoan", nullable = false)
    private Integer maTaiKhoan;

    @Column(name = "MaKhuyenMai")
    private Integer maKhuyenMai;

    @Column(name = "NgayDatHang")
    private LocalDateTime ngayDatHang;

    @Column(name = "TongTien")
    private BigDecimal tongTien;

    @Column(name = "TrangThaiDonHang", length = 100)
    private String trangThaiDonHang; // "Chờ xử lý", "Đang giao", "Đã giao", "Đã hủy"

    @Column(name = "DiaChiGiaoHang", columnDefinition = "TEXT")
    private String diaChiGiaoHang;
}