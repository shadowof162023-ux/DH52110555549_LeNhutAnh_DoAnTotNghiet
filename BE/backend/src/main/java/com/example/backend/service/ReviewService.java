package com.example.backend.service;

import com.example.backend.entity.Review;
import com.example.backend.repository.OrderRepository;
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

    @Autowired
    private OrderRepository orderRepository;

    // 🔥 1. LOGIC LƯU ĐÁNH GIÁ (Có kiểm tra điều kiện đã mua biến thể của sản phẩm & đã nhận hàng)
    public Review saveReview(Review review) {
        if (review.getSoSao() < 1 || review.getSoSao() > 5) {
            throw new RuntimeException("Số sao đánh giá bắt buộc phải từ 1 đến 5 sao!");
        }

        // Kiểm tra xem khách đã mua biến thể của sản phẩm này chưa và đơn đã giao thành công chưa
        boolean daMuaHang = orderRepository.hasUserPurchasedProductVariant(
                review.getMaTaiKhoan(),
                review.getMaSanPham()
        );

        if (!daMuaHang) {
            throw new RuntimeException("Bạn cần phải mua và nhận sản phẩm này thành công thì mới được phép đánh giá!");
        }

        review.setNgayDanhGia(LocalDateTime.now());
        return reviewRepository.save(review);
    }

    // (Hỗ trợ thêm một hàm quá tải nếu Controller của bạn đang dùng kiểu Object DTO / Request riêng)
    // Nếu bạn không dùng ReviewRequest thì có thể bỏ qua hàm bên dưới này.
    /*
    public Review addReview(ReviewRequest request) {
        Review review = new Review();
        review.setMaTaiKhoan(request.getMaTaiKhoan());
        review.setMaSanPham(request.getMaSanPham());
        review.setSoSao(request.getSoSao());
        review.setBinhLuan(request.getBinhLuan());
        return saveReview(review);
    }
    */

    // 🔥 2. LẤY DANH SÁCH ĐÁNH GIÁ THEO SẢN PHẨM
    public List<Review> getReviewsByProduct(Integer maSanPham) {
        return reviewRepository.findByMaSanPham(maSanPham);
    }

    // 🔥 3. LOGIC SỬA ĐÁNH GIÁ (Của Khách hàng)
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

    // 🔥 4. LOGIC XÓA ĐÁNH GIÁ (Của Admin hoặc Khách hàng muốn gỡ)
    public void deleteReview(Integer maDanhGia) {
        if (!reviewRepository.existsById(maDanhGia)) {
            throw new RuntimeException("Không tìm thấy mã đánh giá cần xóa!");
        }
        reviewRepository.deleteById(maDanhGia);
    }
}