package com.example.backend.controller;

import com.example.backend.entity.ProductVariant;
import com.example.backend.service.ProductVariantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/product-variants")
public class ProductVariantController {

    @Autowired
    private ProductVariantService variantService;

    // 1. Lấy tất cả biến thể
    @GetMapping
    public List<ProductVariant> getAllVariants() {
        return variantService.getAllVariants();
    }

    // 2. Lấy chi tiết 1 biến thể theo ID
    @GetMapping("/{id}")
    public ResponseEntity<ProductVariant> getVariantById(@PathVariable Integer id) {
        return ResponseEntity.ok(variantService.getVariantById(id));
    }

    // 3. Lấy tất cả biến thể của một sản phẩm (Ví dụ: xem tất cả các cấu hình của iPhone 15)
    @GetMapping("/product/{productId}")
    public List<ProductVariant> getVariantsByProductId(@PathVariable Integer productId) {
        return variantService.getVariantsByProductId(productId);
    }

    // 4. Thêm mới biến thể sản phẩm
    @PostMapping
    public ProductVariant createVariant(@RequestBody ProductVariant variant) {
        return variantService.saveVariant(variant);
    }

    // 5. Cập nhật biến thể sản phẩm
    @PutMapping("/{id}")
    public ResponseEntity<ProductVariant> updateVariant(@PathVariable Integer id, @RequestBody ProductVariant variantDetails) {
        ProductVariant variant = variantService.getVariantById(id);

        variant.setMauSac(variantDetails.getMauSac());
        variant.setDungLuong(variantDetails.getDungLuong());
        variant.setGiaBan(variantDetails.getGiaBan());
        variant.setHinhAnhBienThe(variantDetails.getHinhAnhBienThe());
        variant.setProduct(variantDetails.getProduct());

        return ResponseEntity.ok(variantService.saveVariant(variant));
    }

    // 6. Xóa biến thể
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteVariant(@PathVariable Integer id) {
        variantService.deleteVariant(id);
        return ResponseEntity.ok("Xóa biến thể sản phẩm thành công!");
    }
}