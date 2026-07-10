package com.example.backend.service;

import com.example.backend.entity.Account;
import com.example.backend.repository.AccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AccountService {

    @Autowired
    private AccountRepository accountRepository;

    public Account getAccountById(Integer id) {
        return accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản với ID: " + id));
    }

    public Account login(String username, String password) {
        Account account = accountRepository.findByTenDangNhap(username)
                .orElseThrow(() -> new RuntimeException("Tên đăng nhập không tồn tại!"));

        if (!account.getMatKhau().equals(password)) {
            throw new RuntimeException("Mật khẩu không chính xác!");
        }
        return account;
    }

    public void changePassword(Integer id, String oldPassword, String newPassword) {
        Account account = getAccountById(id);
        if (!account.getMatKhau().equals(oldPassword)) {
            throw new RuntimeException("Mật khẩu cũ không chính xác!");
        }
        account.setMatKhau(newPassword);
        accountRepository.save(account);
    }
    // Lấy toàn bộ danh sách tài khoản trong Database
    public java.util.List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    // Xóa tài khoản dựa vào ID (maTaiKhoan)
    public void deleteAccount(Integer id) {
        // Kiểm tra xem tài khoản có tồn tại không trước khi xóa
        if (!accountRepository.existsById(id)) {
            throw new RuntimeException("Lỗi: Không tìm thấy tài khoản với ID: " + id + " để xóa!");
        }
        accountRepository.deleteById(id);
    }

    public Account updateProfile(Integer id, Account updatedData) {
        Account account = getAccountById(id);
        account.setHoTen(updatedData.getHoTen());
        account.setEmail(updatedData.getEmail());
        account.setSoDienThoai(updatedData.getSoDienThoai());
        account.setDiaChi(updatedData.getDiaChi());
        account.setAvatar(updatedData.getAvatar());
        return accountRepository.save(account);
    }
}