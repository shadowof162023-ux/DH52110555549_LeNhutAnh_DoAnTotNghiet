package com.example.backend.service;

import com.example.backend.entity.Cart;
import com.example.backend.entity.CartItem;
import com.example.backend.repository.CartRepository;
import com.example.backend.repository.CartItemRepository;
import com.example.backend.repository.ProductVariantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional // Đảm bảo tính toàn vẹn dữ liệu khi ghi/xóa nhiều bảng
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    // 1. Lấy danh sách item trong giỏ hàng của User
    public List<CartItem> getCartItemsByUserId(Integer maTaiKhoan) {
        Cart cart = cartRepository.findByMaTaiKhoan(maTaiKhoan)
                .orElseThrow(() -> new RuntimeException("Tài khoản chưa khởi tạo giỏ hàng!"));
        return cartItemRepository.findByMaGioHang(cart.getMaGioHang());
    }
    @Autowired
    private ProductVariantRepository productVariantRepository;
    // 2. Thêm sản phẩm biến thể vào giỏ hàng (Xử lý cộng dồn số lượng)
    public void addToCart(Integer maTaiKhoan, Integer maBienThe, Integer soLuongMua) {
        // Tìm giỏ hàng của user, nếu chưa có thì tự động tạo mới luôn
        if (!productVariantRepository.existsById(maBienThe)) {
            throw new RuntimeException("Lỗi: Mã biến thể sản phẩm (ID: " + maBienThe + ") không tồn tại trên hệ thống!");
        }
        Cart cart = cartRepository.findByMaTaiKhoan(maTaiKhoan)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setMaTaiKhoan(maTaiKhoan);
                    newCart.setNgayTao(LocalDateTime.now());
                    return cartRepository.save(newCart);
                });

        // Kiểm tra xem món mặt hàng biến thể này đã có trong giỏ chưa
        Optional<CartItem> existingItem = cartItemRepository
                .findByMaGioHangAndMaBienThe(cart.getMaGioHang(), maBienThe);

        if (existingItem.isPresent()) {
            // Đã tồn tại -> Cộng dồn số lượng mua mới vào số lượng cũ
            CartItem item = existingItem.get();
            item.setSoLuongMua(item.getSoLuongMua() + soLuongMua);
            cartItemRepository.save(item);
        } else {
            // Chưa tồn tại -> Tạo mới dòng dữ liệu trong CART_ITEM
            CartItem newItem = new CartItem();
            newItem.setMaGioHang(cart.getMaGioHang());
            newItem.setMaBienThe(maBienThe);
            newItem.setSoLuongMua(soLuongMua);
            cartItemRepository.save(newItem);
        }
    }

    // 3. Cập nhật số lượng trực tiếp tại trang xem giỏ hàng
    public void updateCartItemQuantity(Integer maChiTietGioHang, Integer soLuongMoi) {
        if (soLuongMoi <= 0) {
            cartItemRepository.deleteById(maChiTietGioHang); // Số lượng bằng 0 thì xóa luôn khỏi giỏ
        } else {
            CartItem item = cartItemRepository.findById(maChiTietGioHang)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy món hàng này trong giỏ!"));
            item.setSoLuongMua(soLuongMoi);
            cartItemRepository.save(item);
        }
    }

    // 4. Xóa lẻ 1 item ra khỏi giỏ hàng
    public void removeCartItem(Integer maChiTietGioHang) {
        if (!cartItemRepository.existsById(maChiTietGioHang)) {
            throw new RuntimeException("Món hàng không tồn tại hoặc đã bị xóa trước đó!");
        }
        cartItemRepository.deleteById(maChiTietGioHang);
    }

    // 5. Xóa sạch toàn bộ giỏ hàng (Gọi khi đặt hàng thành công)
    public void clearCart(Integer maTaiKhoan) {
        Cart cart = cartRepository.findByMaTaiKhoan(maTaiKhoan)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giỏ hàng để xóa sạch!"));
        cartItemRepository.deleteByMaGioHang(cart.getMaGioHang());
    }

}