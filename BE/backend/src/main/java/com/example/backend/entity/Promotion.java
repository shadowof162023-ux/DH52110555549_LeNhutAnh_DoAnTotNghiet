package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "PROMOTION")
@Data
public class Promotion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaKhuyenMai")
    private Integer maKhuyenMai;

    @Column(name = "TenChuongTrinh", length = 255)
    private String tenChuongTrinh;

    @Column(name = "MaGiamGia", length = 50, unique = true, nullable = false)
    private String maGiamGia; // Ví dụ: "XMAS2026", "GIAM50"

    @Column(name = "PhanTramGiam", nullable = false)
    private Float phanTramGiam; // Ví dụ: 0.10 (cho 10%) hoặc 10.0 (tùy bạn quy ước)

    @Column(name = "NgayKetThuc")
    private LocalDate ngayKetThuc;
}