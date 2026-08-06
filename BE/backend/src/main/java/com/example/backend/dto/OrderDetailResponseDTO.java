package com.example.backend.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class OrderDetailResponseDTO {
    private Integer maChiTietDonHang;
    private Integer soLuong;
    private BigDecimal giaTaiThoidiemMua;
    private String tenSanPham;
    private String mauSac;
}