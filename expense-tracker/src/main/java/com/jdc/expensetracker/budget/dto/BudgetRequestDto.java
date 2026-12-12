package com.jdc.expensetracker.budget.dto;

import com.jdc.expensetracker.budget.BudgetPeriod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

public record BudgetRequestDto (
    @NotNull(message = "DAILY, WEEKLY, MONTHLY ထည့်ရန်လိုအပ်ပါသည်။")
    BudgetPeriod period,

    @NotNull(message = "သတ်မှတ်ငွေပမာဏ ထည့်ရန် လိုအပ်ပါသည်။")
    @DecimalMin(value = "0.01", message = "သတ်မှတ်ငွေပမာဏ 0 ထက်ကြီးရပါမည်။")
    BigDecimal limitAmount,

    @NotNull(message = "User ID ထည့်ရန်လိုအပ်ပါသည်။")
    UUID userId,

    UUID categoryId

    ){
}
