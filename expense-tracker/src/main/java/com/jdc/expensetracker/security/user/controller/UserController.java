package com.jdc.expensetracker.security.user.controller;

import com.jdc.expensetracker.security.user.dto.*;
import com.jdc.expensetracker.security.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @PostMapping("/register")
    public ResponseEntity<UserResponseDto> register (@Valid @RequestBody UserRegistrationRequestDto dto){
        UserResponseDto responseDto=userService.register(dto);
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }
    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login (@Valid @RequestBody UserLoginRequestDto requestDto){
        AuthResponseDto responseDto=userService.login(requestDto);
        return ResponseEntity.ok(responseDto);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponseDto> refreshToken(@Valid @RequestBody RefreshTokenRequestDto dto){
        return ResponseEntity.ok(userService.refreshToken(dto));
    }

    @GetMapping("/find")
    public List<UserResponseDto> findAllUser(){
        return userService.findAllUser();
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponseDto> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequestDto dto){
        return ResponseEntity.ok(userService.forgotPassword(dto));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponseDto> resetPassword(
            @Valid @RequestBody ResetPasswordRequestDto dto
    ){
        return ResponseEntity.ok(userService.resetPassword(dto));
    }

}
