package com.example.backend.service;

import com.example.backend.entity.Account;
import com.example.backend.entity.OtpVerification;
import com.example.backend.repository.AccountRepository;
import com.example.backend.repository.OtpVerificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@Service
public class AuthService {

    @Autowired
    private OtpVerificationRepository otpRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private JavaMailSender mailSender;

    // Hàm sinh mã OTP ngẫu nhiên và gửi mail dùng chung
    private void generateAndSendEmail(String email, String subject, String messageText) {
        String otp = String.valueOf(new Random().nextInt(900000) + 100000);

        OtpVerification otpVerification = new OtpVerification();
        otpVerification.setEmail(email);
        otpVerification.setOtpCode(otp);
        otpVerification.setExpiryTime(LocalDateTime.now().plusMinutes(5));
        otpRepository.save(otpVerification);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject(subject);
        message.setText(messageText + otp + ". Mã có hiệu lực trong 5 phút.");
        mailSender.send(message);
    }

    // 1. GỬI OTP ĐĂNG KÝ (Kiểm tra trùng username/email trước khi gửi)
    public void validateAndSendRegisterOtp(String username, String email) {
        if (accountRepository.existsByTenDangNhap(username)) {
            throw new RuntimeException("Lỗi: Tên đăng nhập '" + username + "' đã được sử dụng!");
        }
        if (accountRepository.existsByEmail(email)) {
            throw new RuntimeException("Lỗi: Email '" + email + "' đã được đăng ký tài khoản khác!");
        }
        generateAndSendEmail(email, "Mã OTP Đăng ký tài khoản", "Mã OTP để hoàn tất đăng ký tài khoản của bạn là: ");
    }

    // 2. XÁC NHẬN OTP VÀ LƯU TÀI KHOẢN ĐĂNG KÝ
    public Account registerWithOtp(Account account, String userOtp) {
        validateOtp(account.getEmail(), userOtp);

        if (accountRepository.existsByTenDangNhap(account.getTenDangNhap())) {
            throw new RuntimeException("Tên đăng nhập đã tồn tại!");
        }

        account.setLoaiTaiKhoan("USER"); // Mặc định tài khoản đăng ký mới có quyền USER
        Account savedAccount = accountRepository.save(account);
        otpRepository.deleteById(account.getEmail()); // Xóa OTP sau khi sử dụng thành công
        return savedAccount;
    }

    // 3. GỬI OTP QUÊN MẬT KHẨU (Email phải tồn tại trong DB mới gửi)
    public void sendForgotPasswordOtp(String email) {
        if (!accountRepository.existsByEmail(email)) {
            throw new RuntimeException("Lỗi: Không tìm thấy tài khoản nào liên kết với Email này!");
        }
        generateAndSendEmail(email, "Mã OTP Khôi phục mật khẩu", "Mã OTP để đặt lại mật khẩu của bạn là: ");
    }

    // 4. XÁC THỰC OTP VÀ ĐỔI MẬT KHẨU MỚI
    public void resetPasswordWithOtp(String email, String newPassword, String userOtp) {
        validateOtp(email, userOtp);

        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản tương ứng với Email!"));

        account.setMatKhau(newPassword);
        accountRepository.save(account);
        otpRepository.deleteById(email); // Xóa OTP sau khi cập nhật mật khẩu thành công
    }

    // Hàm dùng chung để kiểm tra OTP hợp lệ hoặc hết hạn
    private void validateOtp(String email, String userOtp) {
        OtpVerification otpVerification = otpRepository.findById(email)
                .orElseThrow(() -> new RuntimeException("Chưa có mã OTP nào được gửi tới Email này!"));

        if (otpVerification.getExpiryTime().isBefore(LocalDateTime.now())) {
            otpRepository.delete(otpVerification);
            throw new RuntimeException("Mã OTP đã hết hạn! Vui lòng lấy mã mới.");
        }

        if (!otpVerification.getOtpCode().equals(userOtp)) {
            throw new RuntimeException("Mã OTP nhập vào không chính xác!");
        }
    }
}