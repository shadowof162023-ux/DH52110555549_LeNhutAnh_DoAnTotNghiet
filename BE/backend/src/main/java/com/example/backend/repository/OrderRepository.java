package com.example.backend.repository;

import com.example.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Integer> {

    // Tìm lịch sử đơn hàng của 1 khách
    List<Order> findByMaTaiKhoan(Integer maTaiKhoan);

    // Kiểm tra xem khách hàng đã mua và nhận thành công sản phẩm (thông qua biến thể) hay chưa
    @Query("SELECT COUNT(o) > 0 FROM Order o " +
            "JOIN o.chiTietDonHangs c " +
            "JOIN c.productVariant v " +
            "WHERE o.maTaiKhoan = :maTaiKhoan " +
            "AND v.product.maSanPham = :maSanPham " +
            "AND o.trangThaiDonHang = 'Đã giao'")
    boolean hasUserPurchasedProductVariant(
            @Param("maTaiKhoan") Integer maTaiKhoan,
            @Param("maSanPham") Integer maSanPham
    );
}