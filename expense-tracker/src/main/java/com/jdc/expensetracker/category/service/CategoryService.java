package com.jdc.expensetracker.category.service;

import com.jdc.expensetracker.category.Category;
import com.jdc.expensetracker.category.CategoryRepository;
import com.jdc.expensetracker.category.dto.CategoryRequestDto;
import com.jdc.expensetracker.category.dto.CategoryResponseDto;
import com.jdc.expensetracker.category.mapper.CategoryMapper;
import com.jdc.expensetracker.security.user.entity.User;
import com.jdc.expensetracker.security.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;
    private final UserRepository userRepository;

    @Transactional
    public CategoryResponseDto createCategory(CategoryRequestDto dto){
        User user = userRepository.findById(dto.userId())
                .orElseThrow(()-> new RuntimeException("User ရှာမတွေ့ပါ။"));

        Category category =categoryMapper.toEntity(dto,user);
        Category savedCategory=categoryRepository.save(category);

        return categoryMapper.toResponseDto(savedCategory);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponseDto> getCategoryByUserId(UUID userId){
        return categoryRepository.findByUserId(userId)
                .stream()
                .map(categoryMapper::toResponseDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CategoryResponseDto> findAll(){
        return categoryRepository.findAll()
                .stream()
                .map(categoryMapper::toResponseDto)
                .collect(Collectors.toList());

    }

    @Transactional
    public void deleteCategory(UUID id){
        if(!categoryRepository.existsById(id)){
            throw new RuntimeException("Category အားရှာမတွေ့ပါ။");
        }
         categoryRepository.deleteById(id);

    }


}
