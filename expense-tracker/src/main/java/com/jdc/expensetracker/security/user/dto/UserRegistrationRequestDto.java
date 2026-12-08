package com.jdc.expensetracker.security.user.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public record UserRegistrationRequestDto(

        @NotBlank(message = "FirstName ထည့်ရန်လိုအပ်သည်။")
        String firstName,

        @NotBlank(message = "LastName ထည့်ရန်လိုအပ်သည်။")
        String lastName,

        @NotBlank(message = "UserName ထည့်ရန်လိုအပ်ပါသည်။")
        String username,

        @NotBlank(message = "Email ထည့်ရန်လိုအပ်ပါသည်။")
        String email,

        @NotBlank(message = "phoneNumber ထည့်ရန်လိုအပ်ပါသည်။")
        String phoneNumber,

        @NotBlank(message = "Password ထည့်ရန်လိုအပ်ပါသည်။")
        String password
) {
}
