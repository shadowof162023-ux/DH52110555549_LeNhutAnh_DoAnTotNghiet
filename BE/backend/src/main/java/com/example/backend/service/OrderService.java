package com.example.backend.service;

import com.example.backend.dto.OrderDetailResponseDTO;
import com.example.backend.dto.OrderResponseDTO;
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
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderService {

    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderDetailRepository orderDetailRepository;
    @Autowired private CartService cartService;
    @Autowired private InventoryRepository inventoryRepository;
    @Autowired private ProductVariantRepository productVariantRepository;
    @Autowired private PromotionService promotionService;

    // 1. Lấy toàn bộ đơn hàng (Dành cho Admin quản lý) -> Trả về DTO tránh lỗi Proxy
    public List<OrderResponseDTO> getAllOrders() {
        List<Order> orders = orderRepository.findAll();
        return convertToDTOList(orders);
    }

    // 2. Xử lý đặt hàng hoàn chỉnh (KHÔNG TRỪ KHO TẠI ĐÂY)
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

        if (maTaiKhoan != null) {
            cartItems = cartService.getCartItemsByUserId(maTaiKhoan);
        } else {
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

        Promotion appliedPromotion = null;
        if (maGiamGia != null && !maGiamGia.trim().isEmpty()) {
            appliedPromotion = promotionService.validatePromotion(maGiamGia);
        }

        BigDecimal total = BigDecimal.ZERO;
        List<OrderDetail> detailsToSave = new ArrayList<>();

        Order order = new Order();
        order.setMaTaiKhoan(maTaiKhoan);
        order.setHoTen(hoTen);
        order.setSoDienThoai(soDienThoai);
        order.setGhiChu(ghiChu);
        order.setNgayDatHang(LocalDateTime.now());
        order.setDiaChiGiaoHang(diaChiGiaoHang);
        order.setPhuongThucThanhToan(phuongThucThanhToan);
        order.setTrangThaiDonHang("Chờ xác nhận");

        if (appliedPromotion != null) {
            order.setMaKhuyenMai(appliedPromotion.getMaKhuyenMai());
        }

        for (CartItem item : cartItems) {
            ProductVariant variant = productVariantRepository.findById(item.getMaBienThe())
                    .orElseThrow(() -> new RuntimeException("Lỗi: Biến thể không tồn tại!"));

            Inventory inventory = inventoryRepository.findByMaBienThe(item.getMaBienThe())
                    .orElseThrow(() -> new RuntimeException("Sản phẩm chưa được cấu hình tồn kho!"));

            if (inventory.getSoLuongTon() < item.getSoLuongMua()) {
                throw new RuntimeException("Sản phẩm '" + variant.getMauSac() + "' chỉ còn tồn " + inventory.getSoLuongTon() + " máy trong kho!");
            }

            OrderDetail detail = new OrderDetail();
            detail.setProductVariant(variant);
            detail.setSoLuong(item.getSoLuongMua());
            detail.setGiaTaiThoidiemMua(variant.getGiaBan());
            detail.setOrder(order);

            detailsToSave.add(detail);

            total = total.add(variant.getGiaBan().multiply(new BigDecimal(item.getSoLuongMua())));
        }

        if (appliedPromotion != null) {
            BigDecimal discountPercent = BigDecimal.valueOf(appliedPromotion.getPhanTramGiam());
            total = total.subtract(total.multiply(discountPercent));
        }

        order.setTongTien(total);

        Order savedOrder = orderRepository.save(order);

        for (OrderDetail detail : detailsToSave) {
            detail.setOrder(savedOrder);
            orderDetailRepository.save(detail);
        }

        if (maTaiKhoan != null) {
            cartService.clearCart(maTaiKhoan);
        }

        Map<String, Object> responseData = new HashMap<>();
        responseData.put("order", savedOrder);

        if ("ZALOPAY".equalsIgnoreCase(phuongThucThanhToan)) {
            String zaloPayDemoUrl = "https://sb-openapi.zalopay.vn/v2/create?orderId=" + savedOrder.getMaDonHang() + "&amount=" + total;
            responseData.put("paymentUrl", zaloPayDemoUrl);
            responseData.put("message", "Đơn hàng đã tạo thành công!");
        } else {
            responseData.put("paymentUrl", null);
            responseData.put("message", "Đặt hàng thành công!");
        }

        return responseData;
    }

    public Order getOrderById(Integer maDonHang) {
        return orderRepository.findById(maDonHang).orElse(null);
    }

    // 3. Cập nhật trạng thái đơn hàng (Dành cho Admin)
    @Transactional
    public Order updateOrderStatus(Integer maDonHang, String trangThaiMoi) {
        Order order = orderRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng có mã: " + maDonHang));

        String trangThaiCu = order.getTrangThaiDonHang();

        if ("CANCELLED".equalsIgnoreCase(trangThaiCu) || "Đã hủy".equalsIgnoreCase(trangThaiCu)) {
            throw new RuntimeException("Đơn hàng đã bị hủy, không thể thay đổi trạng thái nữa!");
        }

        if ("DELIVERED".equalsIgnoreCase(trangThaiCu) || "Đã giao".equalsIgnoreCase(trangThaiCu)) {
            throw new RuntimeException("Đơn hàng đã hoàn thành (Đã giao), không thể thay đổi trạng thái nữa!");
        }

        boolean laTrangThaiDaGiao = "DELIVERED".equalsIgnoreCase(trangThaiMoi) || "Đã giao".equalsIgnoreCase(trangThaiMoi);
        boolean chuaTungGiaoTruocDo = !"DELIVERED".equalsIgnoreCase(trangThaiCu) && !"Đã giao".equalsIgnoreCase(trangThaiCu);

        if (laTrangThaiDaGiao && chuaTungGiaoTruocDo) {
            List<OrderDetail> orderDetails = orderDetailRepository.findByMaDonHang(maDonHang);

            for (OrderDetail detail : orderDetails) {
                Integer maBienThe = detail.getProductVariant().getMaBienThe();

                Inventory inventory = inventoryRepository.findByMaBienThe(maBienThe)
                        .orElseThrow(() -> new RuntimeException("Không tìm thấy kho của biến thể ID: " + maBienThe));

                if (inventory.getSoLuongTon() < detail.getSoLuong()) {
                    throw new RuntimeException("Sản phẩm trong kho không đủ để hoàn tất đơn hàng này!");
                }

                inventory.setSoLuongTon(inventory.getSoLuongTon() - detail.getSoLuong());
                inventoryRepository.save(inventory);
            }
        }

        order.setTrangThaiDonHang(trangThaiMoi);
        return orderRepository.save(order);
    }

    // 4. Lấy lịch sử đơn hàng theo tài khoản -> Trả về DTO tránh lỗi Proxy
    public List<OrderResponseDTO> getOrderHistory(Integer maTaiKhoan) {
        List<Order> orders = orderRepository.findByMaTaiKhoan(maTaiKhoan);
        return convertToDTOList(orders);
    }

    @Transactional
    public Order cancelOrderForGuestOrUser(Integer maDonHang, Integer maTaiKhoan, String soDienThoai) {
        Order order = orderRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng có mã: " + maDonHang));

        String trangThaiCu = order.getTrangThaiDonHang();

        if ("CANCELLED".equalsIgnoreCase(trangThaiCu) || "Đã hủy".equalsIgnoreCase(trangThaiCu)) {
            throw new RuntimeException("Đơn hàng này đã được hủy trước đó rồi!");
        }
        if ("DELIVERED".equalsIgnoreCase(trangThaiCu) || "Đã giao".equalsIgnoreCase(trangThaiCu)) {
            throw new RuntimeException("Đơn hàng đã hoàn thành (Đã giao), không thể hủy!");
        }

        order.setTrangThaiDonHang("Đã hủy");
        return orderRepository.save(order);
    }

    // ==========================================
    // HÀM DÙNG CHUNG: Chuyển đổi từ Entity sang DTO
    // ==========================================
    private List<OrderResponseDTO> convertToDTOList(List<Order> orders) {
        return orders.stream().map(order -> {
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

            return dto;
        }).collect(Collectors.toList());
    }
    public Map<String, Object> getOrderStatistics() {
        List<Order> allOrders = orderRepository.findAll();

        // Tổng số đơn hàng (hoặc số lượng khách đặt)
        long totalOrders = allOrders.size();

        // Tính tổng số tiền nhận được từ các đơn hàng KHÔNG bị hủy
        BigDecimal totalRevenue = allOrders.stream()
                .filter(order -> !"Đã hủy".equalsIgnoreCase(order.getTrangThaiDonHang())
                        && !"CANCELLED".equalsIgnoreCase(order.getTrangThaiDonHang()))
                .map(Order::getTongTien)
                .filter(tien -> tien != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new HashMap<>();
        stats.put("tongSoDonHang", totalOrders);
        stats.put("tongSoTienNhanDuoc", totalRevenue);
        return stats;
    }
}