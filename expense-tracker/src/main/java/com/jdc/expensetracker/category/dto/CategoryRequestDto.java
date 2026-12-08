package com.jdc.expensetracker.category.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CategoryRequestDto(

        @NotBlank(message = "Category Name ထည့်ရန်လိုအပ်ပါသည်။")
        String name,

        @NotBlank(message = "Category Type ထည့်ရန်လိုအပ်ပါသည်။")
        String type,

        @NotNull(message = "User Id ထည့်ရန်လိုအပ်ပါသည်။")
        UUID userId
) {
}
