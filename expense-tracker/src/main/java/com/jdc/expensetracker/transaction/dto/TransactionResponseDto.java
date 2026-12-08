package com.jdc.expensetracker.transaction.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record TransactionResponseDto(
        UUID id,
        BigDecimal amount,
        String description,
        LocalDate transactionDate,
        String categoryName
) {
}
