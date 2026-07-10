package com.example.backend.repository;

import com.example.backend.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Integer> {

    // Hàm này rất quan trọng để sau này lấy ra các màu, dung lượng của 1 sản phẩm cụ thể
    List<ProductVariant> findByProductMaSanPham(Integer maSanPham);
}