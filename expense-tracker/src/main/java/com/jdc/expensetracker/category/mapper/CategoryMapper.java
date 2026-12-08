package com.jdc.expensetracker.category.mapper;

import com.jdc.expensetracker.category.Category;
import com.jdc.expensetracker.category.dto.CategoryRequestDto;
import com.jdc.expensetracker.category.dto.CategoryResponseDto;
import com.jdc.expensetracker.security.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public Category toEntity(CategoryRequestDto dto, User user){
        if(dto == null){
            return null;
        }

        Category category = new Category();
        category.setName(dto.name());
        category.setType(dto.type());
        category.setUser(user);

        return category;
    }

    public CategoryResponseDto toResponseDto(Category category){
        if(category== null){
            return null;
        }

        return new CategoryResponseDto(
                category.getId(),
                category.getName(),
                category.getType()
        );
    }
}
