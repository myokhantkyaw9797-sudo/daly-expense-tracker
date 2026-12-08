package com.jdc.expensetracker.security.user.dto;

public record AuthResponseDto(
        String accessToken,
        String refreshToken,
        UserResponseDto user
) {
}
