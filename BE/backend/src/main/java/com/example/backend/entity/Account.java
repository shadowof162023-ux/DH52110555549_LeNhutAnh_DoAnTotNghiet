package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "ACCOUNT")
@Data
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaTaiKhoan")
    private Integer maTaiKhoan;

    @Column(name = "TenDangNhap", nullable = false, length = 100, unique = true)
    private String tenDangNhap;

    @Column(name = "MatKhau", nullable = false, length = 255)
    private String matKhau;

    @Column(name = "HoTen", length = 150)
    private String hoTen;

    @Column(name = "Email", length = 150, unique = true)
    private String email;

    @Column(name = "SoDienThoai", length = 15)
    private String soDienThoai;

    @Column(name = "DiaChi", columnDefinition = "TEXT")
    private String diaChi;

    @Column(name = "LoaiTaiKhoan", length = 50)
    private String loaiTaiKhoan; // "ADMIN" hoặc "USER"

    @Column(name = "Avatar", length = 255)
    private String avatar;
}