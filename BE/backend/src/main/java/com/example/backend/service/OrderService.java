package com.example.backend.service;

import com.example.backend.entity.*;
import com.example.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class OrderService {

    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderDetailRepository orderDetailRepository;
    @Autowired private CartService cartService;
    @Autowired private InventoryRepository inventoryRepository;
    @Autowired private ProductVariantRepository productVariantRepository;
    @Autowired private PromotionService promotionService;

    // 1. API GET LIST: Lấy toàn bộ đơn hàng dành cho Admin quản lý
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // 2. Hàm checkout nâng cấp: Trả về Map chứa thông tin Đơn hàng và Link ZaloPay nếu cần
    public Map<String, Object> checkout(Integer maTaiKhoan, String diaChiGiaoHang, String maGiamGia, String phuongThucThanhToan) {

        List<CartItem> cartItems = cartService.getCartItemsByUserId(maTaiKhoan);
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Giỏ hàng của bạn đang trống, không thể đặt hàng!");
        }

        Promotion appliedPromotion = null;
        if (maGiamGia != null && !maGiamGia.trim().isEmpty()) {
            appliedPromotion = promotionService.validatePromotion(maGiamGia);
        }

        BigDecimal total = BigDecimal.ZERO;
        List<OrderDetail> detailsToSave = new ArrayList<>();

        for (CartItem item : cartItems) {
            ProductVariant variant = productVariantRepository.findById(item.getMaBienThe())
                    .orElseThrow(() -> new RuntimeException("Lỗi: Biến thể không tồn tại!"));

            Inventory inventory = inventoryRepository.findByMaBienThe(item.getMaBienThe())
                    .orElseThrow(() -> new RuntimeException("Sản phẩm chưa được cấu hình tồn kho!"));

            if (inventory.getSoLuongTon() < item.getSoLuongMua()) {
                throw new RuntimeException("Sản phẩm '" + variant.getMauSac() + "' chỉ còn tồn " + inventory.getSoLuongTon() + " máy!");
            }

            inventory.setSoLuongTon(inventory.getSoLuongTon() - item.getSoLuongMua());
            inventoryRepository.save(inventory);

            OrderDetail detail = new OrderDetail();
            detail.setMaBienThe(item.getMaBienThe());
            detail.setSoLuong(item.getSoLuongMua());
            detail.setGiaTaiThoidiemMua(variant.getGiaBan());
            detailsToSave.add(detail);

            total = total.add(variant.getGiaBan().multiply(new BigDecimal(item.getSoLuongMua())));
        }

        if (appliedPromotion != null) {
            BigDecimal discountPercent = BigDecimal.valueOf(appliedPromotion.getPhanTramGiam());
            total = total.subtract(total.multiply(discountPercent));
        }

        // Khởi tạo trạng thái đơn dựa trên phương thức thanh toán
        Order order = new Order();
        order.setMaTaiKhoan(maTaiKhoan);
        order.setNgayDatHang(LocalDateTime.now());
        order.setDiaChiGiaoHang(diaChiGiaoHang);
        order.setTongTien(total);
        if (appliedPromotion != null) {
            order.setMaKhuyenMai(appliedPromotion.getMaKhuyenMai());
        }

        if ("ZALOPAY".equalsIgnoreCase(phuongThucThanhToan)) {
            order.setTrangThaiDonHang("Chưa thanh toán");
        } else {
            order.setTrangThaiDonHang("Chờ xử lý");
        }

        Order savedOrder = orderRepository.save(order);

        for (OrderDetail detail : detailsToSave) {
            detail.setMaDonHang(savedOrder.getMaDonHang());
            orderDetailRepository.save(detail);
        }

        cartService.clearCart(maTaiKhoan);

        Map<String, Object> responseData = new HashMap<>();
        responseData.put("order", savedOrder);

        // 🔥 TÍCH HỢP MÔ PHỎNG LẤY LINK THANH TOÁN ZALOPAY
        if ("ZALOPAY".equalsIgnoreCase(phuongThucThanhToan)) {
            String zaloPayDemoUrl = "https://sb-openapi.zalopay.vn/v2/create?orderId=" + savedOrder.getMaDonHang() + "&amount=" + total;
            responseData.put("paymentUrl", zaloPayDemoUrl);
            responseData.put("message", "Đơn hàng đã tạo thành công! Hãy chuyển hướng người dùng sang paymentUrl để quét mã.");
        } else {
            responseData.put("paymentUrl", null);
            responseData.put("message", "Đặt hàng thành công bằng hình thức COD!");
        }

        return responseData;
    }

    // 3. API dành cho Admin cập nhật trạng thái đơn hàng (Đã tách ra khỏi hàm checkout)
    public Order updateOrderStatus(Integer maDonHang, String trangThaiMoi) {
        Order order = orderRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng có mã: " + maDonHang));

        order.setTrangThaiDonHang(trangThaiMoi);
        return orderRepository.save(order);
    }

    // 4. API Xem lịch sử mua hàng của khách
    public List<Order> getOrderHistory(Integer maTaiKhoan) {
        return orderRepository.findByMaTaiKhoan(maTaiKhoan);
    }
}