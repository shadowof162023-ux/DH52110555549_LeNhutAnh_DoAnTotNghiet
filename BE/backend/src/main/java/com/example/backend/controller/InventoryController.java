package com.example.backend.controller;

import com.example.backend.entity.Inventory;
import com.example.backend.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    @Autowired
    private InventoryRepository inventoryRepository;

    // 1. API tăng/giảm hoặc cập nhật số lượng tồn kho thủ công (Dành cho Admin nhập hàng)
    @PutMapping("/update-stock")
    public ResponseEntity<?> updateStock(@RequestBody Map<String, Object> request) {
        try {
            Integer maBienThe = (Integer) request.get("maBienThe");
            Integer soLuongTonMoi = (Integer) request.get("soLuongTon");

            Inventory inventory = inventoryRepository.findByMaBienThe(maBienThe)
                    .orElse(new Inventory()); // Nếu chưa có bản ghi kho thì tạo mới luôn

            inventory.setMaBienThe(maBienThe);
            inventory.setSoLuongTon(soLuongTonMoi);
            if(request.containsKey("viTriTrongKho")) {
                inventory.setViTriTrongKho((String) request.get("viTriTrongKho"));
            }

            inventoryRepository.save(inventory);
            return ResponseEntity.ok("Cập nhật số lượng tồn kho thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    // Thêm API này vào để hết lỗi 404 trên Postman
    @GetMapping
    public ResponseEntity<?> getAllInventory() {
        try {
            java.util.List<Inventory> list = inventoryRepository.findAll();
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping("/variant/{maBienThe}")
    public ResponseEntity<?> getByVariant(@PathVariable Integer maBienThe) {
        try {
            java.util.Optional<Inventory> inventoryOpt = inventoryRepository.findByMaBienThe(maBienThe);

            // Nếu tìm thấy dữ liệu kho trong Database
            if (inventoryOpt.isPresent()) {
                return ResponseEntity.ok(inventoryOpt.get());
            }

            // Nếu không tìm thấy bản ghi kho nào phù hợp
            return ResponseEntity.status(404).body("Không tìm thấy dữ liệu kho cho biến thể này!");

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}