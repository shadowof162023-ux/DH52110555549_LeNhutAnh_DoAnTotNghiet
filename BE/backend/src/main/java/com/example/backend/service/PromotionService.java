package com.example.backend.service;

import com.example.backend.entity.Promotion;
import com.example.backend.repository.PromotionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class PromotionService {

    @Autowired
    private PromotionRepository promotionRepository;

    public List<Promotion> getAllPromotions() {
        return promotionRepository.findAll();
    }

    public Promotion createPromotion(Promotion promotion) {
        if (promotionRepository.findByMaGiamGia(promotion.getMaGiamGia()).isPresent()) {
            throw new RuntimeException("Mã giảm giá này đã tồn tại trên hệ thống!");
        }
        return promotionRepository.save(promotion);
    }

    // Hàm cực kỳ quan trọng để kiểm tra mã hợp lệ
    public Promotion validatePromotion(String code) {
        Promotion promotion = promotionRepository.findByMaGiamGia(code)
                .orElseThrow(() -> new RuntimeException("Mã giảm giá '" + code + "' không tồn tại!"));

        if (promotion.getNgayKetThuc() != null && promotion.getNgayKetThuc().isBefore(LocalDate.now())) {
            throw new RuntimeException("Mã giảm giá '" + code + "' đã hết hạn sử dụng!");
        }
        return promotion;
    }
}