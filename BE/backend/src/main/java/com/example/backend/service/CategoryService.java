package com.example.backend.service;

import com.example.backend.entity.Category;
import com.example.backend.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    // Hàm lấy toàn bộ danh mục sản phẩm từ DB lên
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // Hàm thêm mới 1 danh mục vào DB
    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    // Hàm cập nhật (sửa) danh mục dựa vào mã ID
    public Category updateCategory(Integer id, Category categoryDetails) {
        Optional<Category> categoryOpt = categoryRepository.findById(id);
        if (categoryOpt.isPresent()) {
            Category existingCategory = categoryOpt.get();
            existingCategory.setTenDanhMuc(categoryDetails.getTenDanhMuc());
            existingCategory.setMoTaDanhMuc(categoryDetails.getMoTaDanhMuc());
            return categoryRepository.save(existingCategory);
        } else {
            throw new RuntimeException("Không tìm thấy danh mục cần sửa với mã ID: " + id);
        }
    }

    // Hàm xóa danh mục theo ID
    public void deleteCategory(Integer id) {
        categoryRepository.deleteById(id);
    }
    public Category getCategoryById(Integer id) {
        // .orElse(null) hoặc ném ra một Exception tùy theo yêu cầu của bạn
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy danh mục với ID: " + id));
    }
}