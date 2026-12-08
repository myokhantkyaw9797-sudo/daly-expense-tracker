package com.jdc.expensetracker.security.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ForgotPasswordRequestDto (
        @NotBlank(message = "Email ထည့်ရန်လိုအပ်ပါသည်။")
        @Email(message = "မှန်ကန်သော Email လိပ်စာ ထည့်ပါ။")
        String email
){
}
