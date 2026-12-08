package com.jdc.expensetracker.security.user.dto;

import jakarta.validation.constraints.NotBlank;

public record UserLoginRequestDto(
        @NotBlank(message = "Username or Email ထည့်ရန်လိုအပ်ပါသည်။")
        String usernameOrEamil,

        @NotBlank(message = "Password ထည့်ရန်လိုအပ်ပါသည်။")
        String password
) {
}
