package com.example.backend.controller;

import com.example.backend.entity.Review;
import com.example.backend.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map; // 🔥 Bổ sung import này để hết báo đỏ lỗi Map

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    // 1. API Khách hàng gửi đánh giá sản phẩm
    @PostMapping("/add")
    public ResponseEntity<?> addReview(@RequestBody Review review) {
        try {
            return ResponseEntity.ok(reviewService.saveReview(review));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 2. API Lấy toàn bộ đánh giá của 1 sản phẩm cụ thể
    @GetMapping("/product/{maSanPham}")
    public ResponseEntity<?> getByProduct(@PathVariable Integer maSanPham) {
        try {
            return ResponseEntity.ok(reviewService.getReviewsByProduct(maSanPham));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 3. API Khách hàng sửa lại đánh giá (Số sao & Bình luận)
    @PutMapping("/update/{maDanhGia}")
    public ResponseEntity<?> updateReview(@PathVariable Integer maDanhGia, @RequestBody Map<String, Object> request) {
        try {
            Integer soSaoMoi = (Integer) request.get("soSao");
            String binhLuanMoi = (String) request.get("binhLuan");

            Review updated = reviewService.updateReview(maDanhGia, soSaoMoi, binhLuanMoi);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 4. API Xóa một đánh giá/bình luận (Admin hoặc Khách hàng gỡ)
    @DeleteMapping("/delete/{maDanhGia}")
    public ResponseEntity<?> deleteReview(@PathVariable Integer maDanhGia) {
        try {
            reviewService.deleteReview(maDanhGia);
            return ResponseEntity.ok("Xóa bình luận/đánh giá thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}