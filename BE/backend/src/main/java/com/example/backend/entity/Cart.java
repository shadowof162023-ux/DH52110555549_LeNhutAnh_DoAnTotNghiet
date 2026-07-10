package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "CART")
@Data
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaGioHang")
    private Integer maGioHang;

    @Column(name = "MaTaiKhoan", nullable = false, unique = true)
    private Integer maTaiKhoan;

    @Column(name = "NgayTao")
    private LocalDateTime ngayTao;
}