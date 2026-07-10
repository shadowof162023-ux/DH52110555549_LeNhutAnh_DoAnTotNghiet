package com.example.backend.service;

import com.example.backend.entity.Review;
import com.example.backend.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    public Review saveReview(Review review) {
        if (review.getSoSao() < 1 || review.getSoSao() > 5) {
            throw new RuntimeException("Số sao đánh giá bắt buộc phải từ 1 đến 5 sao!");
        }
        review.setNgayDanhGia(LocalDateTime.now());
        return reviewRepository.save(review);
    }

    public List<Review> getReviewsByProduct(Integer maSanPham) {
        return reviewRepository.findByMaSanPham(maSanPham);
    }// 🔥 1. LOGIC SỬA ĐÁNH GIÁ (Của Khách hàng)
    public Review updateReview(Integer maDanhGia, Integer soSaoMoi, String binhLuanMoi) {
        Review existingReview = reviewRepository.findById(maDanhGia)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đánh giá có ID: " + maDanhGia));

        if (soSaoMoi < 1 || soSaoMoi > 5) {
            throw new RuntimeException("Số sao sửa đổi bắt buộc phải từ 1 đến 5 sao!");
        }

        existingReview.setSoSao(soSaoMoi);
        existingReview.setBinhLuan(binhLuanMoi);
        existingReview.setNgayDanhGia(LocalDateTime.now()); // Cập nhật lại thời gian sửa

        return reviewRepository.save(existingReview);
    }

    // 🔥 2. LOGIC XÓA ĐÁNH GIÁ (Của Admin hoặc Khách hàng muốn gỡ)
    public void deleteReview(Integer maDanhGia) {
        if (!reviewRepository.existsById(maDanhGia)) {
            throw new RuntimeException("Không tìm thấy mã đánh giá cần xóa!");
        }
        reviewRepository.deleteById(maDanhGia);
    }
}