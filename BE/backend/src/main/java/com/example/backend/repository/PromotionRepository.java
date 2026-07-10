package com.example.backend.repository;

import com.example.backend.entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, Integer> {
    // Tìm mã giảm giá xem có tồn tại trong hệ thống hay không bằng chuỗi text nhập vào
    Optional<Promotion> findByMaGiamGia(String maGiamGia);
}