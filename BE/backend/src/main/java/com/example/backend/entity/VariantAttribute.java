package com.example.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "variant_attribute")
public class VariantAttribute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "ten_thuoc_tinh")
    private String tenThuocTinh; // Ví dụ: "Màu sắc", "Dung lượng", "Kích thước màn hình"

    @Column(name = "gia_tri")
    private String giaTri;       // Ví dụ: "Tự Nhiên", "256GB", "55 inch"

    @ManyToOne
    @JoinColumn(name = "ma_bien_the")
    @JsonIgnore
    private ProductVariant variant;

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getTenThuocTinh() { return tenThuocTinh; }
    public void setTenThuocTinh(String tenThuocTinh) { this.tenThuocTinh = tenThuocTinh; }

    public String getGiaTri() { return giaTri; }
    public void setGiaTri(String giaTri) { this.giaTri = giaTri; }

    public ProductVariant getVariant() { return variant; }
    public void setVariant(ProductVariant variant) { this.variant = variant; }
}