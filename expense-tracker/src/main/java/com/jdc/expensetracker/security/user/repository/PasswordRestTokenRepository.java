package com.jdc.expensetracker.security.user.repository;

import com.jdc.expensetracker.security.user.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PasswordRestTokenRepository extends JpaRepository<PasswordResetToken, UUID> {
    Optional<PasswordResetToken> findTopByEmailAndResetCodeAndUsedFalseOrderByExpiresAtDesc(
            String email,
            String resetCode
    );

}
