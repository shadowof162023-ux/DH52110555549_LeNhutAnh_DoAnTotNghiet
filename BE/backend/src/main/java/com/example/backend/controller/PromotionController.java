package com.example.backend.controller;

import com.example.backend.entity.Promotion;
import com.example.backend.service.PromotionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/promotions")
public class PromotionController {

    @Autowired
    private PromotionService promotionService;

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(promotionService.getAllPromotions());
    }

    @PostMapping("/add")
    public ResponseEntity<?> addPromotion(@RequestBody Promotion promotion) {
        try {
            return ResponseEntity.ok(promotionService.createPromotion(promotion));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/check/{code}")
    public ResponseEntity<?> checkCode(@PathVariable String code) {
        try {
            return ResponseEntity.ok(promotionService.validatePromotion(code));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }
}