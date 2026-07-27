package com.example.backend.controller;

import com.example.backend.entity.Inventory;
import com.example.backend.entity.Product;
import com.example.backend.entity.ProductVariant;
import com.example.backend.entity.VariantAttribute;
import com.example.backend.repository.InventoryRepository;
import com.example.backend.service.ProductService;
import com.example.backend.service.ProductVariantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/product-variants")
public class ProductVariantController {

    @Autowired
    private ProductVariantService variantService;

    @Autowired
    private ProductService productService;

    @Autowired
    private InventoryRepository inventoryRepository;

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

    // 3. Lấy tất cả biến thể của một sản phẩm
    @GetMapping("/product/{productId}")
    public List<ProductVariant> getVariantsByProductId(@PathVariable Integer productId) {
        return variantService.getVariantsByProductId(productId);
    }

    // 4. Thêm mới biến thể sản phẩm (Tự động khởi tạo kho tồn kho = 0)
    @PostMapping
    public ResponseEntity<?> createVariant(@RequestBody ProductVariant variant) {
        // Gán ngược khóa ngoại cho các thuộc tính động khi thêm mới
        if (variant.getAttributes() != null) {
            for (VariantAttribute attr : variant.getAttributes()) {
                attr.setVariant(variant);
            }
        }

        // Lưu biến thể vào database
        ProductVariant savedVariant = variantService.saveVariant(variant);

        // Tự động tạo bản ghi kho cho biến thể mới với số lượng tồn mặc định là 0
        Inventory defaultInventory = new Inventory();
        defaultInventory.setMaBienThe(savedVariant.getMaBienThe());
        defaultInventory.setSoLuongTon(0);
        defaultInventory.setViTriTrongKho("Chưa phân khu");
        inventoryRepository.save(defaultInventory);

        return ResponseEntity.ok(savedVariant);
    }

    // 5. Cập nhật biến thể
    @PutMapping("/{id}")
    public ResponseEntity<ProductVariant> updateVariant(@PathVariable Integer id, @RequestBody ProductVariant variantDetails) {
        ProductVariant variant = variantService.getVariantById(id);

        // Cập nhật giá và hình ảnh biến thể
        variant.setGiaBan(variantDetails.getGiaBan());
        variant.setHinhAnh(variantDetails.getHinhAnh());

        // Kiểm tra nếu đổi sang sản phẩm khác
        if (variantDetails.getProduct() != null && variantDetails.getProduct().getMaSanPham() != null) {
            Integer newProductId = variantDetails.getProduct().getMaSanPham();
            Product newProduct = productService.getProductById(newProductId);
            if (newProduct != null) {
                variant.setProduct(newProduct);
            }
        }

        // Cập nhật danh sách thuộc tính động
        if (variantDetails.getAttributes() != null) {
            if (variant.getAttributes() == null) {
                variant.setAttributes(new ArrayList<>());
            } else {
                variant.getAttributes().clear();
            }
            variant.getAttributes().addAll(variantDetails.getAttributes());
            for (VariantAttribute attr : variant.getAttributes()) {
                attr.setVariant(variant);
            }
        }

        return ResponseEntity.ok(variantService.saveVariant(variant));
    }

    // 6. Xóa biến thể
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteVariant(@PathVariable Integer id) {
        variantService.deleteVariant(id);
        return ResponseEntity.ok("Xóa biến thể sản phẩm thành công!");
    }
}