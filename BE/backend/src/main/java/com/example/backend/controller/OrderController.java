package com.example.backend.controller;

import com.example.backend.entity.Order;
import com.example.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // 1. API Đặt hàng (Hỗ trợ cả khách có tài khoản lẫn khách vãng lai không cần tài khoản, kèm COD hoặc ZALOPAY)
    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody Map<String, Object> request) {
        try {
            // maTaiKhoan có thể là null nếu khách mua không cần tài khoản
            Integer maTaiKhoan = request.get("maTaiKhoan") != null ? (Integer) request.get("maTaiKhoan") : null;

            // Thông tin giao hàng và người nhận (đặc biệt cần thiết khi khách không có tài khoản)
            String hoTen = (String) request.get("hoTen");
            String soDienThoai = (String) request.get("soDienThoai");
            String diaChiGiaoHang = (String) request.get("diaChiGiaoHang");
            String ghiChu = (String) request.get("ghiChu");
            String maGiamGia = (String) request.get("maGiamGia");

            // Danh sách sản phẩm mua (Dùng cho khách vãng lai gửi từ localStorage lên, hoặc lấy từ giỏ hàng database nếu có maTaiKhoan)
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> items = (List<Map<String, Object>>) request.get("items");

            // Phương thức thanh toán: "COD" hoặc "ZALOPAY"
            String phuongThucThanhToan = (String) request.get("phuongThucThanhToan");
            if (phuongThucThanhToan == null) phuongThucThanhToan = "COD";

            // Gọi Service xử lý tổng hợp
            Map<String, Object> result = orderService.checkout(
                    maTaiKhoan, hoTen, soDienThoai, diaChiGiaoHang, ghiChu, maGiamGia, phuongThucThanhToan, items
            );

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // API Admin cập nhật trạng thái đơn hàng
    @PutMapping("/{maDonHang}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Integer maDonHang, @RequestBody Map<String, String> request) {
        try {
            String trangThaiMoi = request.get("trangThaiDonHang");
            Order updatedOrder = orderService.updateOrderStatus(maDonHang, trangThaiMoi);
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 2. API Xem lịch sử mua hàng của 1 khách hàng cụ thể
    @GetMapping("/user/{maTaiKhoan}")
    public ResponseEntity<?> getHistory(@PathVariable Integer maTaiKhoan) {
        try {
            return ResponseEntity.ok(orderService.getOrderHistory(maTaiKhoan));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 3. API Admin lấy toàn bộ danh sách đơn hàng để quản lý
    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        try {
            return ResponseEntity.ok(orderService.getAllOrders());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}