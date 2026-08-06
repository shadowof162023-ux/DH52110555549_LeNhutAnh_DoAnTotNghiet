package com.example.backend.repository;

import com.example.backend.entity.OrderDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderDetailRepository extends JpaRepository<OrderDetail, Integer> {

    // Sửa lại truy vấn theo thuộc tính đối tượng order bên trong OrderDetail
    @Query("SELECT od FROM OrderDetail od WHERE od.order.maDonHang = :maDonHang")
    List<OrderDetail> findByMaDonHang(@Param("maDonHang") Integer maDonHang);
}