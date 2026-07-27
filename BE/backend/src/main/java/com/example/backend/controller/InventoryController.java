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


    @PutMapping("/update-stock")
    public ResponseEntity<?> updateStock(@RequestBody Map<String, Object> request) {
        try {
            // Chuyển đổi an toàn sang Integer dù dữ liệu là Integer hay Long
            Integer maBienThe = request.get("maBienThe") != null ? ((Number) request.get("maBienThe")).intValue() : null;
            Integer soLuongTonMoi = request.get("soLuongTon") != null ? ((Number) request.get("soLuongTon")).intValue() : null;

            if (maBienThe == null || soLuongTonMoi == null) {
                return ResponseEntity.badRequest().body("Thiếu thông tin mã biến thể hoặc số lượng tồn!");
            }

            Inventory inventory = inventoryRepository.findByMaBienThe(maBienThe)
                    .orElse(new Inventory());

            inventory.setMaBienThe(maBienThe);
            inventory.setSoLuongTon(soLuongTonMoi);

            if (request.containsKey("viTriTrongKho") && request.get("viTriTrongKho") != null) {
                inventory.setViTriTrongKho(request.get("viTriTrongKho").toString());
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