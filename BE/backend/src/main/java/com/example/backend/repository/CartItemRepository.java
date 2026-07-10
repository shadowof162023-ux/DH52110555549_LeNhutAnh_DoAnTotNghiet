package com.example.backend.repository;

import com.example.backend.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Integer> {
    // Lấy danh sách toàn bộ vật phẩm trong 1 giỏ hàng
    List<CartItem> findByMaGioHang(Integer maGioHang);

    // Tìm một biến thể cụ thể xem đã có sẵn trong giỏ hàng đó chưa
    Optional<CartItem> findByMaGioHangAndMaBienThe(Integer maGioHang, Integer maBienThe);

    // Xóa sạch tất cả các item thuộc về 1 giỏ hàng (dùng khi hủy giỏ hoặc sau thanh toán)
    void deleteByMaGioHang(Integer maGioHang);
}