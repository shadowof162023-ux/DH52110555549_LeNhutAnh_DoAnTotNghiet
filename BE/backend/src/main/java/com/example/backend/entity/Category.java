package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "CATEGORY") // Tên bảng phải trùng khớp hoàn toàn với MySQL
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    // Kiểm tra kỹ các đoạn trong ngoặc @Column(name = "...") xem có giống hệt SQL không:

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaDanhMuc") // Viết hoa chữ M, D
    private Integer maDanhMuc;

    @Column(name = "TenDanhMuc", nullable = false, length = 255) // Viết hoa chữ T, D
    private String tenDanhMuc;

    @Column(name = "MoTaDanhMuc", columnDefinition = "TEXT") // Viết hoa chữ M, T, D
    private String moTaDanhMuc;
}