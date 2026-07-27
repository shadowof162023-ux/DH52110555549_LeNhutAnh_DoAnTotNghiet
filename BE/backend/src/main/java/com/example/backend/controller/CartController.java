package com.example.backend.controller;

import com.example.backend.entity.CartItem;
import com.example.backend.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    // 1. API Lấy toàn bộ sản phẩm trong giỏ của một User cụ thể (Dành cho khách có tài khoản)
    @GetMapping("/user/{maTaiKhoan}")
    public ResponseEntity<?> getCart(@PathVariable Integer maTaiKhoan) {
        try {
            List<CartItem> items = cartService.getCartItemsByUserId(maTaiKhoan);
            return ResponseEntity.ok(items);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 2. API Thêm món hàng vào giỏ hàng (Dành cho khách có tài khoản lưu Database)
    @PostMapping("/add")
    public ResponseEntity<String> addToCart(@RequestBody Map<String, Object> request) {
        try {
            Integer maTaiKhoan = (Integer) request.get("maTaiKhoan");
            Integer maBienThe = (Integer) request.get("maBienThe");
            Integer soLuongMua = (Integer) request.get("soLuongMua");

            cartService.addToCart(maTaiKhoan, maBienThe, soLuongMua);
            return ResponseEntity.ok("Đã thêm sản phẩm vào giỏ hàng thành công!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 3. API Thay đổi số lượng mua của 1 item bất kỳ trong giỏ
    @PutMapping("/item/{maChiTietGioHang}")
    public ResponseEntity<String> updateQuantity(
            @PathVariable Integer maChiTietGioHang,
            @RequestBody Map<String, Integer> request) {
        try {
            Integer soLuongMoi = request.get("soLuongMua");
            cartService.updateCartItemQuantity(maChiTietGioHang, soLuongMoi);
            return ResponseEntity.ok("Cập nhật số lượng thành công!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 4. API Xóa một món hàng ra khỏi giỏ
    @DeleteMapping("/item/{maChiTietGioHang}")
    public ResponseEntity<String> removeItem(@PathVariable Integer maChiTietGioHang) {
        try {
            cartService.removeCartItem(maChiTietGioHang);
            return ResponseEntity.ok("Đã xóa món hàng khỏi giỏ!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 5. API Xóa sạch giỏ hàng của User
    @DeleteMapping("/clear/{maTaiKhoan}")
    public ResponseEntity<String> clearCart(@PathVariable Integer maTaiKhoan) {
        try {
            cartService.clearCart(maTaiKhoan);
            return ResponseEntity.ok("Giỏ hàng đã được dọn sạch!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}