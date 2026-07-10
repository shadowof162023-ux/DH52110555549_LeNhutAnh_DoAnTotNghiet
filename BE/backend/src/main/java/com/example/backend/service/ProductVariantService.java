package com.example.backend.service;

import com.example.backend.entity.ProductVariant;
import com.example.backend.repository.ProductRepository; // Import thêm ProductRepository
import com.example.backend.repository.ProductVariantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ProductVariantService {

    @Autowired
    private ProductVariantRepository variantRepository;

    @Autowired
    private ProductRepository productRepository; // 1. Tiêm ProductRepository vào đây

    public List<ProductVariant> getAllVariants() {
        return variantRepository.findAll();
    }

    public ProductVariant getVariantById(Integer id) {
        return variantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy biến thể với ID: " + id));
    }

    public List<ProductVariant> getVariantsByProductId(Integer productId) {
        return variantRepository.findByProductMaSanPham(productId);
    }

    // 2. Sửa lại hàm lưu để chủ động kiểm tra MaSanPham
    public ProductVariant saveVariant(ProductVariant variant) {
        // Kiểm tra xem dữ liệu gửi lên có chứa thông tin Product và MaSanPham không
        if (variant.getProduct() == null || variant.getProduct().getMaSanPham() == null) {
            throw new IllegalArgumentException("Lỗi: Yêu cầu phải cung cấp mã sản phẩm (maSanPham) cho biến thể!");
        }

        Integer maSanPham = variant.getProduct().getMaSanPham();

        // Chủ động kiểm tra xem mã sản phẩm này có tồn tại trong DB không
        boolean exists = productRepository.existsById(maSanPham);
        if (!exists) {
            // Ném ra một ngoại lệ với lời nhắn rõ ràng
            throw new RuntimeException("Không tìm thấy sản phẩm chính nào có mã ID bằng: " + maSanPham);
        }

        // Nếu tồn tại thì mới cho phép lưu xuống database
        return variantRepository.save(variant);
    }

    public void deleteVariant(Integer id) {
        variantRepository.deleteById(id);
    }
}