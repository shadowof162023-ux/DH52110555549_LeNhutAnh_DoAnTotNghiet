package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "REVIEW")
@Data
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaDanhGia")
    private Integer maDanhGia;

    @Column(name = "MaTaiKhoan", nullable = false)
    private Integer maTaiKhoan;

    @Column(name = "MaSanPham", nullable = false)
    private Integer maSanPham;

    @Column(name = "SoSao", nullable = false)
    private Integer soSao; // Từ 1 đến 5 sao

    @Column(name = "BinhLuan", columnDefinition = "TEXT")
    private String binhLuan;

    @Column(name = "NgayDanhGia")
    private LocalDateTime ngayDanhGia;
}