package com.example.backend.controller;

import com.example.backend.entity.Account;
import com.example.backend.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register/send-otp")
    public ResponseEntity<String> sendRegisterOtp(@RequestBody Map<String, String> request) {
        try {
            authService.validateAndSendRegisterOtp(request.get("tenDangNhap"), request.get("email"));
            return ResponseEntity.ok("Mã OTP đăng ký đã được gửi tới email!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/register/verify")
    public ResponseEntity<?> verifyAndRegister(@RequestBody Map<String, Object> request) {
        try {
            String otp = (String) request.get("otp");
            Account account = new Account();
            account.setTenDangNhap((String) request.get("tenDangNhap"));
            account.setMatKhau((String) request.get("matKhau"));
            account.setEmail((String) request.get("email"));
            account.setHoTen((String) request.get("hoTen"));
            account.setSoDienThoai((String) request.get("soDienThoai"));
            account.setDiaChi((String) request.get("diaChi"));

            Account registeredUser = authService.registerWithOtp(account, otp);
            return ResponseEntity.ok(registeredUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/forgot-password/send-otp")
    public ResponseEntity<String> sendForgotPasswordOtp(@RequestBody Map<String, String> request) {
        try {
            authService.sendForgotPasswordOtp(request.get("email"));
            return ResponseEntity.ok("Mã OTP khôi phục mật khẩu đã được gửi!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<String> resetPassword(@RequestBody Map<String, String> request) {
        try {
            authService.resetPasswordWithOtp(request.get("email"), request.get("matKhauMoi"), request.get("otp"));
            return ResponseEntity.ok("Đặt lại mật khẩu thành công!");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}