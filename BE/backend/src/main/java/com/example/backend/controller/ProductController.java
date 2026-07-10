package com.example.backend.controller;

import com.example.backend.entity.Product;
import com.example.backend.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    // 1. Lấy toàn bộ danh sách sản phẩm
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    // 2. Lấy chi tiết 1 sản phẩm theo ID
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Integer id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    // 3. Lấy danh sách sản phẩm dựa theo mã danh mục (Category)
    @GetMapping("/category/{categoryId}")
    public List<Product> getProductsByCategory(@PathVariable Integer categoryId) {
        return productService.getProductsByCategory(categoryId);
    }

    // 4. Thêm mới một sản phẩm
    @PostMapping
    public Product createProduct(@RequestBody Product product) {
        return productService.saveProduct(product);
    }

    // 5. Cập nhật thông tin sản phẩm
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Integer id, @RequestBody Product productDetails) {
        Product product = productService.getProductById(id);

        product.setTenSanPham(productDetails.getTenSanPham());
        product.setThuongHieu(productDetails.getThuongHieu());
        product.setMoTaChiTiet(productDetails.getMoTaChiTiet());
        product.setHinhAnhDaiDien(productDetails.getHinhAnhDaiDien());
        product.setCategory(productDetails.getCategory()); // Liên kết với Category mới nếu có thay đổi

        return ResponseEntity.ok(productService.saveProduct(product));
    }

    // 6. Xóa sản phẩm theo ID
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable Integer id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok("Xóa sản phẩm thành công!");
    }
}