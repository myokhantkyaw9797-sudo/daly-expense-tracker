package com.jdc.expensetracker.transaction.controller;

import com.jdc.expensetracker.transaction.dto.TransactionRequestDto;
import com.jdc.expensetracker.transaction.dto.TransactionResponseDto;
import com.jdc.expensetracker.transaction.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class transactionController {

    private final TransactionService transactionService;

    @PostMapping("/create")
    public ResponseEntity<TransactionResponseDto> createTransaction(@RequestBody TransactionRequestDto requestDto){
        TransactionResponseDto responseDto =transactionService.createTransaction(requestDto);

        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    @GetMapping("/user/{userid}")
    public ResponseEntity<List<TransactionResponseDto>> getTransactionByUserId(@PathVariable UUID userid){
        List<TransactionResponseDto> responseDto = transactionService.getTransactionByUserId(userid);

        return ResponseEntity.ok(responseDto);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteTransaction(@PathVariable UUID id){
        transactionService.deleteTransaction(id);

        return ResponseEntity.ok("Transaction ကိုအောင်မြင်စွာ ဖျက်လိုက်ပါပြီ။");
    }
}
