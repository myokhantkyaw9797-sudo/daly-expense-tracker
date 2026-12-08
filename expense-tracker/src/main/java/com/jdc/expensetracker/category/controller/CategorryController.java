package com.jdc.expensetracker.category.controller;

import com.jdc.expensetracker.category.dto.CategoryRequestDto;
import com.jdc.expensetracker.category.dto.CategoryResponseDto;
import com.jdc.expensetracker.category.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/category")
@RequiredArgsConstructor
public class CategorryController {
    private final CategoryService categoryService;

    @PostMapping("/create")
    public ResponseEntity<CategoryResponseDto> createCategory(@Valid @RequestBody CategoryRequestDto dto){
        CategoryResponseDto responseDto = categoryService.createCategory(dto);
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    @GetMapping("/get/{userId}")
    public ResponseEntity<List<CategoryResponseDto>> getCategoryByUserId(@PathVariable UUID userId){
        List<CategoryResponseDto> categories = categoryService.getCategoryByUserId(userId);
        return ResponseEntity.ok(categories);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteCategory(@PathVariable UUID id){
        categoryService.deleteCategory(id);
        return ResponseEntity.ok("Category ကို အောင်မြင်စွာဖျက်လိုက်ပါပြီ။");
    }

    @GetMapping("/all")
    public ResponseEntity<List<CategoryResponseDto>> findAll(){
        return ResponseEntity.ok(categoryService.findAll());
    }
}
