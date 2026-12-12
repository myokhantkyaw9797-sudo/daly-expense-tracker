package com.jdc.expensetracker.budget.dto;

import com.jdc.expensetracker.budget.BudgetPeriod;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record BudgetResponseDto(
        UUID id,
        BudgetPeriod period,
        BigDecimal limitAmount,
        UUID categoryId,
        String categoryName,
        LocalDate periodStart,
        LocalDate periodEnd,
        BigDecimal spentAmount,
        BigDecimal remainingAmount,
        double usagePercentage,
        boolean exceeded,
        boolean nearLimit
) {

}
