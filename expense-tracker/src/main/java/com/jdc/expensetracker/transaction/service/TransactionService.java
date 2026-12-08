package com.jdc.expensetracker.transaction.service;

import com.jdc.expensetracker.category.Category;
import com.jdc.expensetracker.category.CategoryRepository;
import com.jdc.expensetracker.security.user.entity.User;
import com.jdc.expensetracker.transaction.Transaction;
import com.jdc.expensetracker.transaction.TransactionRepository;
import com.jdc.expensetracker.transaction.dto.TransactionRequestDto;
import com.jdc.expensetracker.transaction.dto.TransactionResponseDto;
import com.jdc.expensetracker.transaction.mapper.TransactionMapper;
import com.jdc.expensetracker.security.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor

public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionMapper transactionMapper;

    @Transactional
    public TransactionResponseDto createTransaction(TransactionRequestDto requestDto){
        User user =userRepository.findById(requestDto.userId())
                .orElseThrow(()-> new RuntimeException("User အားရှာမတွေ့ပါ။"));

        Category category= categoryRepository.findById(requestDto.categoryId())
                .orElseThrow(()-> new RuntimeException("Category အားရှာမတွေ့ပါ။"));

        Transaction transaction =transactionMapper.toEntity(requestDto,user,category);
        Transaction savedTransaction = transactionRepository.save(transaction);

        return transactionMapper.responseDto(savedTransaction);

    }

    @Transactional(readOnly = true)
    public List<TransactionResponseDto> getTransactionByUserId(UUID userId){
        return transactionRepository.findByUserId(userId)
                .stream()
                .map(transactionMapper::responseDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteTransaction(UUID id){
        if(!transactionRepository.existsById(id)){
            throw new RuntimeException("ရှာမတွေ့သော Transaction ဖြစ်ပါသည်။");
        }
        transactionRepository.deleteById(id);
    }
}
