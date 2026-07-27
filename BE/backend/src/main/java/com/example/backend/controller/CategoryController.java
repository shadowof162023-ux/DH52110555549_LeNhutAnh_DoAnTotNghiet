package com.example.backend.controller;

import com.example.backend.entity.Category;
import com.example.backend.service.CategoryService;
// Thêm các import còn thiếu
import com.example.backend.service.FileStorageService; // Đảm bảo bạn đã có service này hoặc tạo nó
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private FileStorageService fileStorageService; // Inject service lưu file vào đây

    /**
     * 1. LẤY DANH SÁCH TẤT CẢ DANH MỤC
     * Endpoint: GET /api/categories
     */
    @GetMapping
    public ResponseEntity<List<Category>> getAll() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    /**
     * 2. LẤY DANH MỤC THEO ID
     * Endpoint: GET /api/categories/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<Category> getById(@PathVariable Integer id) {
        Category category = categoryService.getCategoryById(id);
        return category != null ? ResponseEntity.ok(category) : ResponseEntity.notFound().build();
    }

    /**
     * 3. THÊM MỚI DANH MỤC (Hỗ trợ nhận file upload từ máy tính)
     * Endpoint: POST /api/categories
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Category> create(
            @RequestParam("tenDanhMuc") String tenDanhMuc,
            @RequestParam("moTaDanhMuc") String moTaDanhMuc,
            @RequestParam(value = "file", required = false) MultipartFile file) {

        Category category = new Category();
        category.setTenDanhMuc(tenDanhMuc);
        category.setMoTaDanhMuc(moTaDanhMuc);

        // Xử lý lưu file (nếu có chọn file từ máy tính)
        if (file != null && !file.isEmpty()) {
            String fileName = fileStorageService.storeFile(file);
            category.setHinhAnh(fileName);
        }

        return ResponseEntity.ok(categoryService.createCategory(category));
    }

    /**
     * 4. SỬA DANH MỤC THEO ID
     * Endpoint: PUT /api/categories/{id}
     */
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Category> update(
            @PathVariable Integer id,
            @RequestParam("tenDanhMuc") String tenDanhMuc,
            @RequestParam("moTaDanhMuc") String moTaDanhMuc,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            Category categoryDetails = new Category();
            categoryDetails.setTenDanhMuc(tenDanhMuc);
            categoryDetails.setMoTaDanhMuc(moTaDanhMuc);

            if (file != null && !file.isEmpty()) {
                String fileName = fileStorageService.storeFile(file);
                categoryDetails.setHinhAnh(fileName);
            }

            return ResponseEntity.ok(categoryService.updateCategory(id, categoryDetails));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * 5. XÓA DANH MỤC THEO ID
     * Endpoint: DELETE /api/categories/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Integer id) {
        try {
            categoryService.deleteCategory(id);
            return ResponseEntity.ok("Đã xóa thành công danh mục có ID: " + id);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi: " + e.getMessage());
        }
    }
}