package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "OTP_VERIFICATION")
@Data
public class OtpVerification {
    @Id
    @Column(name = "Email", length = 150)
    private String email;

    @Column(name = "OtpCode", nullable = false, length = 6)
    private String otpCode;

    @Column(name = "ExpiryTime", nullable = false)
    private LocalDateTime expiryTime;
}