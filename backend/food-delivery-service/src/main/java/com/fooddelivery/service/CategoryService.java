package com.fooddelivery.service;

import com.fooddelivery.dto.request.CreateCategoryRequest;
import com.fooddelivery.dto.response.CategoryDto;
import com.fooddelivery.entity.Category;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;

    @Transactional
    public CategoryDto createCategory(CreateCategoryRequest request) {
        String storedImagePath = fileStorageService.resolveStoredPath(request.getImageUrl());

        Category category = Category.builder()
                .name(request.getName())
                .description(request.getDescription())
                .imageUrl(storedImagePath)
                .active(request.getActive() != null ? request.getActive() : true)
                .build();

        category = categoryRepository.save(category);
        return mapToDto(category);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CreateCategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        String existingImagePath = category.getImageUrl();
        String updatedImagePath = fileStorageService.resolveStoredPath(request.getImageUrl());

        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setImageUrl(updatedImagePath);
        if (request.getActive() != null) {
            category.setActive(request.getActive());
        }

        category = categoryRepository.save(category);

        if (StringUtils.hasText(existingImagePath) && !existingImagePath.equals(updatedImagePath)) {
            fileStorageService.deleteFile(existingImagePath);
        }

        return mapToDto(category);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        String existingImagePath = category.getImageUrl();

        categoryRepository.delete(category);

        if (StringUtils.hasText(existingImagePath)) {
            fileStorageService.deleteFile(existingImagePath);
        }
    }

    private CategoryDto mapToDto(Category category) {
        CategoryDto dto = new CategoryDto();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setDescription(category.getDescription());
        dto.setImageUrl(fileStorageService.getFileUrl(category.getImageUrl()));
        dto.setActive(category.getActive());
        return dto;
    }
}

