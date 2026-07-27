package com.example.backend.service;

import com.example.backend.entity.Product; // Đã sửa thành .entity
import com.example.backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Integer id) {
        // Đã nối liền dòng để tránh lỗi cú pháp
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm với ID: " + id));
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public void deleteProduct(Integer id) {
        productRepository.deleteById(id);
    }

    public List<Product> getProductsByCategory(Integer categoryId) {
        return productRepository.findByCategoryMaDanhMuc(categoryId);
    }

    // Tìm kiếm sản phẩm theo tên
    public List<Product> searchProducts(String keyword) {
        return productRepository.findByTenSanPhamContainingIgnoreCase(keyword);
    }

    // Gợi ý nhanh sản phẩm theo từ khóa
    public List<Product> getSuggestions(String keyword, org.springframework.data.domain.Pageable pageable) {
        return productRepository.findTopSuggestions(keyword, pageable);
    }
}