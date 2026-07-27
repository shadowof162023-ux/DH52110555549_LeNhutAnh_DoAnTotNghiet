package com.example.backend.dto;

import java.util.List;

public class CheckoutRequest {
    // Dùng cho cả khách vãng lai lẫn khách có tài khoản
    private Integer maTaiKhoan; // Có thể null nếu không đăng nhập

    // Thông tin người nhận hàng
    private String hoTen;
    private String soDienThoai;
    private String diaChiNhanHang;
    private String ghiChu;

    private List<CartItemDto> items;

    // Constructors, Getters, Setters...
    public CheckoutRequest() {}

    public Integer getMaTaiKhoan() { return maTaiKhoan; }
    public void setMaTaiKhoan(Integer maTaiKhoan) { this.maTaiKhoan = maTaiKhoan; }

    public String getHoTen() { return hoTen; }
    public void setHoTen(String hoTen) { this.hoTen = hoTen; }

    public String getSoDienThoai() { return soDienThoai; }
    public void setSoDienThoai(String soDienThoai) { this.soDienThoai = soDienThoai; }

    public String getDiaChiNhanHang() { return diaChiNhanHang; }
    public void setDiaChiNhanHang(String diaChiNhanHang) { this.diaChiNhanHang = diaChiNhanHang; }

    public String getGhiChu() { return ghiChu; }
    public void setGhiChu(String ghiChu) { this.ghiChu = ghiChu; }

    public List<CartItemDto> setItems(List<CartItemDto> items) { this.items = items; return null; }
    public List<CartItemDto> getItems() { return items; }
}