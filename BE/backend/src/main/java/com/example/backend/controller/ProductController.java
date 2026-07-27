package com.example.backend.controller;

import com.example.backend.entity.Product;
import com.example.backend.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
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
        Product product = productService.getProductById(id);
        if (product != null) {
            return ResponseEntity.ok(product);
        }
        return ResponseEntity.notFound().build();
    }

    // 3. Lấy danh sách sản phẩm dựa theo mã danh mục (Category)
    @GetMapping("/category/{categoryId}")
    public List<Product> getProductsByCategory(@PathVariable Integer categoryId) {
        return productService.getProductsByCategory(categoryId);
    }

    // 4. Tìm kiếm sản phẩm theo tên (Dành cho trang kết quả tìm kiếm)
    @GetMapping("/search")
    public ResponseEntity<List<Product>> searchProducts(@RequestParam("keyword") String keyword) {
        List<Product> products = productService.searchProducts(keyword);
        return ResponseEntity.ok(products);
    }

    // 5. Gợi ý nhanh sản phẩm theo từ khóa (Trả về tối đa 5 kết quả cho ô input)
    @GetMapping("/suggestions")
    public ResponseEntity<List<Product>> getSuggestions(@RequestParam("keyword") String keyword) {
        List<Product> suggestions = productService.getSuggestions(keyword, PageRequest.of(0, 5));
        return ResponseEntity.ok(suggestions);
    }

    // 6. Thêm mới một sản phẩm
    @PostMapping
    public Product createProduct(@RequestBody Product product) {
        return productService.saveProduct(product);
    }

    // 7. Cập nhật thông tin sản phẩm
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Integer id, @RequestBody Product productDetails) {
        Product product = productService.getProductById(id);
        if (product == null) {
            return ResponseEntity.notFound().build();
        }

        product.setTenSanPham(productDetails.getTenSanPham());
        product.setThuongHieu(productDetails.getThuongHieu());
        product.setMoTaChiTiet(productDetails.getMoTaChiTiet());
        product.setHinhAnhDaiDien(productDetails.getHinhAnhDaiDien());
        product.setCategory(productDetails.getCategory());

        Product updatedProduct = productService.saveProduct(product);
        return ResponseEntity.ok(updatedProduct);
    }

    // 8. Xóa sản phẩm theo ID
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable Integer id) {
        try {
            productService.deleteProduct(id);
            return ResponseEntity.ok("Xóa sản phẩm thành công!");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Không thể xóa sản phẩm do vướng dữ liệu liên quan!");
        }
    }
}