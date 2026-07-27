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

    // 1. Lấy toàn bộ đơn hàng (Dành cho Admin quản lý)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // 2. Xử lý đặt hàng hoàn chỉnh (Hỗ trợ cả Khách có tài khoản lẫn Khách vãng lai)
    public Map<String, Object> checkout(
            Integer maTaiKhoan,
            String hoTen,
            String soDienThoai,
            String diaChiGiaoHang,
            String ghiChu,
            String maGiamGia,
            String phuongThucThanhToan,
            List<Map<String, Object>> itemsFromClient
    ) {
        List<CartItem> cartItems = new ArrayList<>();

        // PHÂN NHÁNH 1: Khách có tài khoản -> Lấy giỏ hàng từ Database
        if (maTaiKhoan != null) {
            cartItems = cartService.getCartItemsByUserId(maTaiKhoan);
        }
        // PHÂN NHÁNH 2: Khách vãng lai -> Lấy danh sách sản phẩm do Frontend gửi lên (từ localStorage)
        else {
            if (itemsFromClient == null || itemsFromClient.isEmpty()) {
                throw new RuntimeException("Giỏ hàng của bạn đang trống, không thể đặt hàng!");
            }
            for (Map<String, Object> rawItem : itemsFromClient) {
                CartItem item = new CartItem();
                item.setMaBienThe((Integer) rawItem.get("maBienThe"));

                Number qty = (Number) rawItem.get("soLuong");
                item.setSoLuongMua(qty != null ? qty.intValue() : 1);

                cartItems.add(item);
            }
        }

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Giỏ hàng của bạn đang trống, không thể đặt hàng!");
        }

        // Kiểm tra mã giảm giá nếu có
        Promotion appliedPromotion = null;
        if (maGiamGia != null && !maGiamGia.trim().isEmpty()) {
            appliedPromotion = promotionService.validatePromotion(maGiamGia);
        }

        BigDecimal total = BigDecimal.ZERO;
        List<OrderDetail> detailsToSave = new ArrayList<>();

        // Kiểm tra tồn kho và tính tiền từng sản phẩm
        for (CartItem item : cartItems) {
            ProductVariant variant = productVariantRepository.findById(item.getMaBienThe())
                    .orElseThrow(() -> new RuntimeException("Lỗi: Biến thể không tồn tại!"));

            Inventory inventory = inventoryRepository.findByMaBienThe(item.getMaBienThe())
                    .orElseThrow(() -> new RuntimeException("Sản phẩm chưa được cấu hình tồn kho!"));

            if (inventory.getSoLuongTon() < item.getSoLuongMua()) {
                throw new RuntimeException("Sản phẩm '" + variant.getMauSac() + "' chỉ còn tồn " + inventory.getSoLuongTon() + " máy trong kho!");
            }

            // Trừ số lượng tồn kho thực tế
            inventory.setSoLuongTon(inventory.getSoLuongTon() - item.getSoLuongMua());
            inventoryRepository.save(inventory);

            // Tạo chi tiết đơn hàng chuẩn bị lưu
            OrderDetail detail = new OrderDetail();
            detail.setMaBienThe(item.getMaBienThe());
            detail.setSoLuong(item.getSoLuongMua());
            detail.setGiaTaiThoidiemMua(variant.getGiaBan());
            detailsToSave.add(detail);

            total = total.add(variant.getGiaBan().multiply(new BigDecimal(item.getSoLuongMua())));
        }

        // Áp dụng phần trăm giảm giá của khuyến mãi
        if (appliedPromotion != null) {
            BigDecimal discountPercent = BigDecimal.valueOf(appliedPromotion.getPhanTramGiam());
            total = total.subtract(total.multiply(discountPercent));
        }

        // Khởi tạo và lưu thông tin Đơn hàng chính
        Order order = new Order();
        order.setMaTaiKhoan(maTaiKhoan); // Sẽ là null nếu là khách vãng lai
        order.setHoTen(hoTen);
        order.setSoDienThoai(soDienThoai);
        order.setGhiChu(ghiChu);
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

        // Lưu danh sách chi tiết đơn hàng vào database
        for (OrderDetail detail : detailsToSave) {
            detail.setMaDonHang(savedOrder.getMaDonHang());
            orderDetailRepository.save(detail);
        }

        // Nếu khách mua bằng tài khoản, tiến hành dọn sạch giỏ hàng trong Database
        if (maTaiKhoan != null) {
            cartService.clearCart(maTaiKhoan);
        }

        // Đóng gói kết quả trả về cho Client
        Map<String, Object> responseData = new HashMap<>();
        responseData.put("order", savedOrder);

        if ("ZALOPAY".equalsIgnoreCase(phuongThucThanhToan)) {
            String zaloPayDemoUrl = "https://sb-openapi.zalopay.vn/v2/create?orderId=" + savedOrder.getMaDonHang() + "&amount=" + total;
            responseData.put("paymentUrl", zaloPayDemoUrl);
            responseData.put("message", "Đơn hàng đã tạo thành công! Hãy chuyển hướng người dùng sang paymentUrl để thanh toán.");
        } else {
            responseData.put("paymentUrl", null);
            responseData.put("message", "Đặt hàng thành công bằng hình thức thanh toán khi nhận hàng (COD)!");
        }

        return responseData;
    }

    // 3. Cập nhật trạng thái đơn hàng (Dành cho Admin)
    public Order updateOrderStatus(Integer maDonHang, String trangThaiMoi) {
        Order order = orderRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng có mã: " + maDonHang));

        order.setTrangThaiDonHang(trangThaiMoi);
        return orderRepository.save(order);
    }

    // 4. Xem lịch sử mua hàng theo tài khoản khách hàng
    public List<Order> getOrderHistory(Integer maTaiKhoan) {
        return orderRepository.findByMaTaiKhoan(maTaiKhoan);
    }
}