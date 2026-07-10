package com.example.backend.repository;

import com.example.backend.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
// JpaRepository giúp bạn có sẵn các hàm cơ bản như findAll, save, deleteById...
public interface CategoryRepository extends JpaRepository<Category, Integer> {
}