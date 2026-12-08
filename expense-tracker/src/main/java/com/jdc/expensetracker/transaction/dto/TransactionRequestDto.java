package com.jdc.expensetracker.transaction.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record TransactionRequestDto (
        @NotNull(message = "ငွေပမာဏထည့်ရန်လိုအပ်ပါသည်။")
        @DecimalMin(value = "0.01",message = "ငွေပမာဏ 0 ထက်ကြီးရပါမည်။")
        BigDecimal amount,

        String description,

        @NotNull(message = "သုံးစွဲသည့်ရက်စွဲထည့်ရန်လိုအပ်ပါသည်။")
        LocalDate transactionDate,

        @NotNull(message = "User ID ထည့်ရန်လိုအပ်ပါသည်။")
        UUID userId,

        @NotNull(message = "Category ID ထည့်ရန်လိုအပ်ပါသည်။")
        UUID categoryId
){

}
