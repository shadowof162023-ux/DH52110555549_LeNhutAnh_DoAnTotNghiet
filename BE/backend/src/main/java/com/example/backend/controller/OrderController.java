package com.example.backend.controller;

import com.example.backend.entity.Order;
import com.example.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // 1. API Đặt hàng (Hỗ trợ cả COD lẫn ZALOPAY)
    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody Map<String, Object> request) {
        try {
            Integer maTaiKhoan = (Integer) request.get("maTaiKhoan");
            String diaChiGiaoHang = (String) request.get("diaChiGiaoHang");
            String maGiamGia = (String) request.get("maGiamGia");

            // 🔥 Nhận thêm phương thức: "COD" hoặc "ZALOPAY" từ Client gửi lên
            String phuongThucThanhToan = (String) request.get("phuongThucThanhToan");
            if (phuongThucThanhToan == null) phuongThucThanhToan = "COD";

            Map<String, Object> result = orderService.checkout(maTaiKhoan, diaChiGiaoHang, maGiamGia, phuongThucThanhToan);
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

    // 🔥 3. API MỚI BỔ SUNG: Admin lấy toàn bộ danh sách đơn hàng để quản lý
    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        try {
            return ResponseEntity.ok(orderService.getAllOrders());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}