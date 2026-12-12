package com.jdc.expensetracker.security.user.service;

import com.jdc.expensetracker.exception.InvalidTokenException;
import com.jdc.expensetracker.exception.ResourceNotFoundException;
import com.jdc.expensetracker.jwt.JwtService;
import com.jdc.expensetracker.security.SecurityUser;
import com.jdc.expensetracker.security.user.entity.PasswordResetToken;
import com.jdc.expensetracker.security.user.repository.PasswordRestTokenRepository;
import com.jdc.expensetracker.security.user.repository.UserRepository;
import com.jdc.expensetracker.security.user.dto.*;
import com.jdc.expensetracker.security.user.entity.User;
import com.jdc.expensetracker.security.user.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PasswordRestTokenRepository passwordRestTokenRepository;
    private final JavaMailSender mailSender;

    @Transactional
    public UserResponseDto register(UserRegistrationRequestDto dto){
        User user =userMapper.toEntity(dto);

        User savedUser=userRepository.save(user);

        return userMapper.toResponseDto(savedUser);
    }

    @Transactional
    public AuthResponseDto login(UserLoginRequestDto dto){
        User user =userRepository.findByUsernameOrEmail(dto.usernameOrEamil())
                .orElseThrow(() -> new BadCredentialsException("Username သို့မဟုတ် Email မှားယွင်းနေပါသည်။"));

        if(!passwordEncoder.matches(dto.password(),user.getPassword())){
            throw new BadCredentialsException("Password မှားယွင်းနေပါသည်။");
        }

        UserDetails userDetails =new SecurityUser(user);
        String accessToken = jwtService.generateAccessToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        return new AuthResponseDto(accessToken, refreshToken, userMapper.toResponseDto(user));
    }

    @Transactional
    public AuthResponseDto refreshToken(RefreshTokenRequestDto dto){
        String refreshToken = dto.refreshToken();
        String username = jwtService.extractUsername(refreshToken);

        User user = userRepository.findByUsernameOrEmail(username)
                .orElseThrow(()-> new RuntimeException("User အားရှာမတွေ့ပါ။"));

        UserDetails userDetails = new SecurityUser(user);
        if (!jwtService.isRefreshTokenValid(refreshToken,userDetails)){
            throw new RuntimeException("Refresh Token မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။");
        }

        String newAccessToken = jwtService.generateAccessToken(userDetails);
        return new AuthResponseDto(newAccessToken, refreshToken, userMapper.toResponseDto(user));
    }

    @Transactional(readOnly = true)
    public List<UserResponseDto> findAllUser(){
        return userRepository.findAll().stream()
                .map(userMapper::toResponseDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public MessageResponseDto forgotPassword(ForgotPasswordRequestDto dto) {
        String normalizedEmail = dto.email().trim().toLowerCase(Locale.ROOT);

        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(user -> {
            String code = String.format("%06d", new java.security.SecureRandom().nextInt(1_000_000));

            PasswordResetToken token = PasswordResetToken.builder()
                    .email(user.getEmail())
                    .resetCode(code)
                    .expiresAt(LocalDateTime.now().plusMinutes(15))
                    .used(false)
                    .build();

            passwordRestTokenRepository.save(token);

            try {
                SimpleMailMessage mailMessage = new SimpleMailMessage();
                mailMessage.setFrom("myokhantkyaw9797@gmail.com");
                mailMessage.setTo(user.getEmail());
                mailMessage.setSubject("Personal Expense Tracker - Password Reset Code");
                mailMessage.setText(
                        "သင့် Password Reset Code မှာ: " + code + "\n" +
                                "ဤ Code သည် ၁၅ မိနစ် အတွင်းသာ အသုံးပြုနိုင်ပါမည်။"
                );
                mailSender.send(mailMessage);
                log.info("Password reset code sent to {}", user.getEmail());
            } catch (Exception ex) {
                log.error("Failed to send reset email to {}: {}", user.getEmail(), ex.getMessage(), ex);
                throw new RuntimeException("Email ပို့ရာတွင် အမှားတစ်ခု ဖြစ်ပွားခဲ့ပါသည်။");
            }

            log.info("Password reset code sent to {}", user.getEmail());
        });

        return new MessageResponseDto(
                "အကောင့်ရှိပါက Password Reset Code ကို Email သို့ ပို့ပေးလိုက်ပါပြီ (၁၅ မီနစ် အတွင်း အသုံးပြုပါ)။"
        );
    }

    @Transactional
    public MessageResponseDto resetPassword(ResetPasswordRequestDto dto) {
        PasswordResetToken token = passwordRestTokenRepository
                .findTopByEmailAndResetCodeAndUsedFalseOrderByExpiresAtDesc(
                        dto.email().trim().toLowerCase(Locale.ROOT),
                        dto.resetCode().trim()
                )
                .orElseThrow(() -> new InvalidTokenException("Reset Code မှားယွင်းနေပါသည်။"));

        if (token.isExpirer()) {
            throw new InvalidTokenException("Reset Code သက်တမ်းကုန်သွားပါပြီ။ ပြန်လည်တောင်းဆိုပါ။");
        }

        User user = userRepository.findByEmailIgnoreCase(token.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("အသုံးပြုသူ အကောင့် မတွေ့ရှိပါ။"));

        user.setPassword(passwordEncoder.encode(dto.newPassword()));
        userRepository.save(user);

        token.setUsed(true);
        passwordRestTokenRepository.save(token);

        return new MessageResponseDto("Password အသစ်ပြောင်းလဲခြင်း အောင်မြင်ပါပြီ။ အခု Login ဝင်နိုင်ပါပြီ။");
    }
}
