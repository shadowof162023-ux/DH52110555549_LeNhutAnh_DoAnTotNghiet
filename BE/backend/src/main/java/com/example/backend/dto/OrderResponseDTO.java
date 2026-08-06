package com.example.backend.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponseDTO {
    private Integer maDonHang;
    private LocalDateTime ngayDatHang;
    private String trangThaiDonHang;
    private String hoTen;
    private String soDienThoai;
    private String diaChiGiaoHang;
    private String phuongThucThanhToan;
    private BigDecimal tongTien;
    private List<OrderDetailResponseDTO> chiTietDonHangs;
}