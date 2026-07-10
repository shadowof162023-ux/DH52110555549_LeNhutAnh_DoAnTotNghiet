package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "CART_ITEM")
@Data
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaChiTietGioHang")
    private Integer maChiTietGioHang;

    @Column(name = "MaGioHang", nullable = false)
    private Integer maGioHang;

    @Column(name = "MaBienThe", nullable = false)
    private Integer maBienThe;

    @Column(name = "SoLuongMua", nullable = false)
    private Integer soLuongMua;
}