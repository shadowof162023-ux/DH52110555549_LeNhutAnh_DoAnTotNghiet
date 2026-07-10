package com.example.backend.repository;

import com.example.backend.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Integer> {
    // Tìm thông tin tồn kho của một biến thể sản phẩm cụ thể
    Optional<Inventory> findByMaBienThe(Integer maBienThe);
}