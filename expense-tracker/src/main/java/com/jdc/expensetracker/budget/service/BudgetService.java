package com.jdc.expensetracker.budget.service;

import com.jdc.expensetracker.budget.Budget;
import com.jdc.expensetracker.budget.BudgetPeriod;
import com.jdc.expensetracker.budget.BudgetRepository;
import com.jdc.expensetracker.budget.dto.BudgetRequestDto;
import com.jdc.expensetracker.budget.dto.BudgetResponseDto;
import com.jdc.expensetracker.category.Category;
import com.jdc.expensetracker.category.CategoryRepository;
import com.jdc.expensetracker.exception.ResourceNotFoundException;
import com.jdc.expensetracker.security.user.entity.User;
import com.jdc.expensetracker.security.user.repository.UserRepository;
import com.jdc.expensetracker.transaction.Transaction;
import com.jdc.expensetracker.transaction.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public BudgetResponseDto createBudget(BudgetRequestDto dto, LocalDate referenceDate) {
        User user = userRepository.findById(dto.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User ရှာမတွေ့ပါ။"));

        Category category = null;
        if (dto.categoryId() != null) {
            category = categoryRepository.findById(dto.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category ရှာမတွေ့ပါ။"));

            if (!category.getUser().getId().equals(user.getId())) {
                throw new IllegalArgumentException("ဤ Category သည် သက်ဆိုင်ရာ User နှင့် မသက်ဆိုင်ပါ။");
            }

            if (!"EXPENSE".equalsIgnoreCase(category.getType())) {
                throw new IllegalArgumentException("Budget သတ်မှတ်ချက်ကို EXPENSE Category များအတွက်သာ ထားနိုင်ပါသည်။");
            }
        }

        Budget budget = Budget.builder()
                .period(dto.period())
                .limitAmount(dto.limitAmount())
                .user(user)
                .category(category)
                .build();

        Budget saved = budgetRepository.save(budget);
        LocalDate ref = referenceDate != null ? referenceDate : LocalDate.now();
        return toStatusDto(saved, ref);
    }

    @Transactional(readOnly = true)
    public List<BudgetResponseDto> getBudgetsWithStatus(UUID userId, LocalDate referenceDate) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User ရှာမတွေ့ပါ။");
        }
        LocalDate ref = referenceDate != null ? referenceDate : LocalDate.now();
        return budgetRepository.findByUserId(userId)
                .stream()
                .map(b -> toStatusDto(b, ref))
                .toList();
    }

    @Transactional
    public void deleteBudget(UUID id) {
        if (!budgetRepository.existsById(id)) {
            throw new ResourceNotFoundException("Budget မှတ်တမ်း ရှာမတွေ့ပါ။");
        }
        budgetRepository.deleteById(id);
    }

    private BudgetResponseDto toStatusDto(Budget budget, LocalDate refDate) {
        LocalDate[] range = resolveRange(budget.getPeriod(), refDate);
        LocalDate start = range[0];
        LocalDate end = range[1];

        List<Transaction> userTx = transactionRepository.findByUserId(budget.getUser().getId());

        BigDecimal spent = userTx.stream()
                .filter(tx -> tx.getTransactionDate() != null)
                .filter(tx -> !tx.getTransactionDate().isBefore(start) && !tx.getTransactionDate().isAfter(end))
                .filter(tx -> tx.getCategory() != null && "EXPENSE".equalsIgnoreCase(tx.getCategory().getType()))
                .filter(tx -> {
                    if (budget.getCategory() == null) return true;
                    return tx.getCategory().getId().equals(budget.getCategory().getId());
                })
                .map(Transaction::getAmount)
                .filter(amt -> amt != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal limit = budget.getLimitAmount();
        boolean exceeded = spent.compareTo(limit) > 0;
        BigDecimal remaining = limit.subtract(spent);

        double usagePct = 0.0;
        if (limit.compareTo(BigDecimal.ZERO) > 0) {
            usagePct = spent.multiply(BigDecimal.valueOf(100))
                    .divide(limit, 1, RoundingMode.HALF_UP)
                    .doubleValue();
        }
        boolean nearLimit = !exceeded && usagePct >= 80.0;

        return new BudgetResponseDto(
                budget.getId(),
                budget.getPeriod(),
                limit,
                budget.getCategory() != null ? budget.getCategory().getId() : null,
                budget.getCategory() != null ? budget.getCategory().getName() : "EXPENSE အားလုံး",
                start,
                end,
                spent,
                remaining,
                usagePct,
                exceeded,
                nearLimit
        );
    }

    private LocalDate[] resolveRange(BudgetPeriod period, LocalDate refDate) {
        return switch (period) {
            case DAILY -> new LocalDate[]{refDate, refDate};
            case WEEKLY -> {
                LocalDate monday = refDate.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                LocalDate sunday = monday.plusDays(6);
                yield new LocalDate[]{monday, sunday};
            }
            case MONTHLY -> {
                LocalDate firstDay = refDate.withDayOfMonth(1);
                LocalDate lastDay = refDate.with(TemporalAdjusters.lastDayOfMonth());
                yield new LocalDate[]{firstDay, lastDay};
            }
            case YEARLY -> {
                LocalDate firstDay = refDate.withDayOfYear(1);
                LocalDate lastDay = refDate.with(TemporalAdjusters.lastDayOfYear());
                yield new LocalDate[]{firstDay, lastDay};
            }
        };
    }
}
