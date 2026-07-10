package com.example.backend.repository;

import com.example.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Integer> {
    // Tìm toàn bộ đánh giá của một sản phẩm cụ thể để hiển thị lên giao diện chi tiết sản phẩm
    List<Review> findByMaSanPham(Integer maSanPham);
}