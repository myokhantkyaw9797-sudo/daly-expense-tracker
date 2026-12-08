package com.jdc.expensetracker.transaction.mapper;

import com.jdc.expensetracker.category.Category;
import com.jdc.expensetracker.security.user.entity.User;
import com.jdc.expensetracker.transaction.Transaction;
import com.jdc.expensetracker.transaction.dto.TransactionRequestDto;
import com.jdc.expensetracker.transaction.dto.TransactionResponseDto;

import org.springframework.stereotype.Component;

@Component
public class TransactionMapper {

    public Transaction toEntity(TransactionRequestDto dto, User user, Category category){
        if(dto == null){
            return null;
        }

        Transaction transaction = new Transaction();
        transaction.setAmount(dto.amount());
        transaction.setDescription(dto.description());
        transaction.setTransactionDate(dto.transactionDate());
        transaction.setUser(user);
        transaction.setCategory(category);

        return transaction;
    }

    public TransactionResponseDto responseDto(Transaction transaction){
        if (transaction == null){
            return null;
        }

        return new TransactionResponseDto(
                transaction.getId(),
                transaction.getAmount(),
                transaction.getDescription(),
                transaction.getTransactionDate(),
                transaction.getCategory()  != null ? transaction.getCategory().getName() :null
        );
    }


}
