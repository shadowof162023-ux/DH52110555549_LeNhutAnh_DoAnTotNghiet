package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "CATEGORY")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaDanhMuc")
    private Integer maDanhMuc;

    @Column(name = "TenDanhMuc", nullable = false, length = 255)
    private String tenDanhMuc;

    @Column(name = "MoTaDanhMuc", columnDefinition = "TEXT")
    private String moTaDanhMuc;

    // THAY ĐỔI Ở ĐÂY: Lưu tên file ảnh thay vì đường dẫn
    @Column(name = "HinhAnh", length = 255)
    private String hinhAnh;
}