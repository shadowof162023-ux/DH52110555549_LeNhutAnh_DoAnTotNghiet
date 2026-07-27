package com.example.backend.repository;

import com.example.backend.entity.Product;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    // 1. Lấy danh sách sản phẩm theo danh mục (Sẵn có của bạn)
    List<Product> findByCategoryMaDanhMuc(Integer maDanhMuc);

    // 2. Tìm kiếm sản phẩm theo tên (Không phân biệt hoa thường)
    List<Product> findByTenSanPhamContainingIgnoreCase(String keyword);

    // 3. Gợi ý nhanh sản phẩm theo từ khóa (Giới hạn số lượng kết quả trả về)
    @Query("SELECT p FROM Product p WHERE LOWER(p.tenSanPham) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Product> findTopSuggestions(@Param("keyword") String keyword, Pageable pageable);
}