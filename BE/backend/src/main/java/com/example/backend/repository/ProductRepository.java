package com.example.backend.repository;

import com.example.backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    // Bạn có thể viết sẵn method này để sau này lấy danh sách sản phẩm theo danh mục
    List<Product> findByCategoryMaDanhMuc(Integer maDanhMuc);
}