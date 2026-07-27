package com.example.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "PRODUCT_VARIANT_IMAGE")
@Data
public class ProductVariantImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @Lob
    @Column(name = "ImageData", columnDefinition = "LONGTEXT")
    // XÂY DỰNG LẠI: Không dùng @JsonIgnore ở đây để dữ liệu ảnh base64 vẫn truyền về được khi cần
    private String imageData;

    // Khóa ngoại trỏ về MaBienThe của bảng ProductVariant
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaBienThe", nullable = false)
    @JsonIgnore // Dùng @JsonIgnore tại đây để cắt đứt vòng lặp gọi ngược lại ProductVariant
    private ProductVariant productVariant;
}