package com.example.backend.controller;

import com.example.backend.dto.OrderDetailResponseDTO;
import com.example.backend.dto.OrderResponseDTO;
import com.example.backend.entity.Order;
import com.example.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173") // Đảm bảo đã có CORS cho React nếu chạy khác cổng
public class OrderController {

    @Autowired
    private OrderService orderService;

    // 1. API Đặt hàng
    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody Map<String, Object> request) {
        try {
            Integer maTaiKhoan = request.get("maTaiKhoan") != null ? (Integer) request.get("maTaiKhoan") : null;
            String hoTen = (String) request.get("hoTen");
            String soDienThoai = (String) request.get("soDienThoai");
            String diaChiGiaoHang = (String) request.get("diaChiGiaoHang");
            String ghiChu = (String) request.get("ghiChu");
            String maGiamGia = (String) request.get("maGiamGia");

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> items = (List<Map<String, Object>>) request.get("items");

            String phuongThucThanhToan = (String) request.get("phuongThucThanhToan");
            if (phuongThucThanhToan == null) phuongThucThanhToan = "COD";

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

    // 2. API Xem lịch sử mua hàng của 1 khách hàng cụ thể (Đã trả về List<OrderResponseDTO>)
    @GetMapping("/user/{maTaiKhoan}")
    public ResponseEntity<?> getHistory(@PathVariable Integer maTaiKhoan) {
        try {
            return ResponseEntity.ok(orderService.getOrderHistory(maTaiKhoan));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 3. API Admin lấy toàn bộ danh sách đơn hàng để quản lý (Đã trả về List<OrderResponseDTO>)
    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        try {
            return ResponseEntity.ok(orderService.getAllOrders());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 4. API Lấy chi tiết một đơn hàng theo mã đơn hàng (Đã tối ưu chuyển sang OrderResponseDTO)
    @GetMapping("/{maDonHang}")
    public ResponseEntity<?> getOrderById(@PathVariable Integer maDonHang) {
        try {
            Order order = orderService.getOrderById(maDonHang);
            if (order != null) {
                // Map trực tiếp sang OrderResponseDTO để tránh lỗi trả về Entity thô
                OrderResponseDTO dto = new OrderResponseDTO();
                dto.setMaDonHang(order.getMaDonHang());
                dto.setNgayDatHang(order.getNgayDatHang());
                dto.setTrangThaiDonHang(order.getTrangThaiDonHang());
                dto.setHoTen(order.getHoTen());
                dto.setSoDienThoai(order.getSoDienThoai());
                dto.setDiaChiGiaoHang(order.getDiaChiGiaoHang());
                dto.setPhuongThucThanhToan(order.getPhuongThucThanhToan());
                dto.setTongTien(order.getTongTien());

                if (order.getChiTietDonHangs() != null) {
                    List<OrderDetailResponseDTO> detailDTOs = order.getChiTietDonHangs().stream().map(detail -> {
                        OrderDetailResponseDTO detailDTO = new OrderDetailResponseDTO();
                        detailDTO.setMaChiTietDonHang(detail.getMaChiTietDonHang());
                        detailDTO.setSoLuong(detail.getSoLuong());
                        detailDTO.setGiaTaiThoidiemMua(detail.getGiaTaiThoidiemMua());

                        if (detail.getProductVariant() != null) {
                            detailDTO.setMauSac(detail.getProductVariant().getMauSac());
                            if (detail.getProductVariant().getProduct() != null) {
                                detailDTO.setTenSanPham(detail.getProductVariant().getProduct().getTenSanPham());
                            }
                        }
                        return detailDTO;
                    }).collect(Collectors.toList());

                    dto.setChiTietDonHangs(detailDTOs);
                }

                return ResponseEntity.ok(dto);
            } else {
                return ResponseEntity.badRequest().body("Không tìm thấy đơn hàng với mã: " + maDonHang);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 5. API Hủy đơn hàng
    @PutMapping("/{maDonHang}/cancel")
    public ResponseEntity<?> cancelOrder(
            @PathVariable Integer maDonHang,
            @RequestParam(required = false) Integer maTaiKhoan,
            @RequestParam(required = false) String soDienThoai) {
        try {
            Order updatedOrder = orderService.cancelOrderForGuestOrUser(maDonHang, maTaiKhoan, soDienThoai);
            return ResponseEntity.ok(Map.of("message", "Hủy đơn hàng thành công!", "order", updatedOrder));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    // 6. API Thống kê tổng số đơn hàng và tổng số tiền nhận được
    @GetMapping("/statistics")
    public ResponseEntity<?> getStatistics() {
        try {
            Map<String, Object> stats = orderService.getOrderStatistics();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}