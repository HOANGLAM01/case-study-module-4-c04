package com.fooddelivery.service;

import com.fooddelivery.dto.request.CreateStaticPageRequest;
import com.fooddelivery.dto.response.StaticPageDto;
import com.fooddelivery.entity.StaticPage;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.StaticPageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class StaticPageService {

    private final StaticPageRepository staticPageRepository;

    @Cacheable(value = "staticPages", unless = "#result == null")
    public List<StaticPageDto> getAllStaticPages() {
        log.info("Fetching all static pages");
        return staticPageRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Cacheable(value = "activeStaticPages", unless = "#result == null")
    public List<StaticPageDto> getActiveStaticPages() {
        log.info("Fetching active static pages");
        return staticPageRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Cacheable(value = "staticPage", key = "#id", unless = "#result == null")
    public StaticPageDto getStaticPageById(Long id) {
        log.info("Fetching static page by id: {}", id);
        StaticPage staticPage = staticPageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Static page", id));
        return mapToDto(staticPage);
    }

    @Cacheable(value = "staticPageBySlug", key = "#slug", unless = "#result == null")
    public StaticPageDto getStaticPageBySlug(String slug) {
        log.info("Fetching static page by slug: {}", slug);
        StaticPage staticPage = staticPageRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Static page with slug: " + slug));
        
        if (!staticPage.getActive()) {
            throw new BusinessException("This page is not available");
        }
        
        return mapToDto(staticPage);
    }

    @CacheEvict(value = {"staticPages", "activeStaticPages", "staticPage", "staticPageBySlug"}, allEntries = true)
    public StaticPageDto createStaticPage(CreateStaticPageRequest request) {
        log.info("Creating static page with slug: {}", request.getSlug());
        
        if (staticPageRepository.existsBySlug(request.getSlug())) {
            throw new BusinessException("A page with slug '" + request.getSlug() + "' already exists");
        }

        StaticPage staticPage = StaticPage.builder()
                .slug(request.getSlug())
                .title(request.getTitle())
                .content(request.getContent())
                .metaDescription(request.getMetaDescription())
                .metaKeywords(request.getMetaKeywords())
                .active(request.getActive())
                .displayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0)
                .build();

        StaticPage savedPage = staticPageRepository.save(staticPage);
        log.info("Static page created successfully with id: {}", savedPage.getId());
        return mapToDto(savedPage);
    }

    @CacheEvict(value = {"staticPages", "activeStaticPages", "staticPage", "staticPageBySlug"}, allEntries = true)
    public StaticPageDto updateStaticPage(Long id, CreateStaticPageRequest request) {
        log.info("Updating static page: {}", id);
        
        StaticPage staticPage = staticPageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Static page", id));

        if (staticPageRepository.existsBySlugAndIdNot(request.getSlug(), id)) {
            throw new BusinessException("A page with slug '" + request.getSlug() + "' already exists");
        }

        staticPage.setSlug(request.getSlug());
        staticPage.setTitle(request.getTitle());
        staticPage.setContent(request.getContent());
        staticPage.setMetaDescription(request.getMetaDescription());
        staticPage.setMetaKeywords(request.getMetaKeywords());
        staticPage.setActive(request.getActive());
        staticPage.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0);

        StaticPage updatedPage = staticPageRepository.save(staticPage);
        log.info("Static page updated successfully: {}", id);
        return mapToDto(updatedPage);
    }

    @CacheEvict(value = {"staticPages", "activeStaticPages", "staticPage", "staticPageBySlug"}, allEntries = true)
    public void deleteStaticPage(Long id) {
        log.info("Deleting static page: {}", id);
        
        StaticPage staticPage = staticPageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Static page", id));

        staticPageRepository.delete(staticPage);
        log.info("Static page deleted successfully: {}", id);
    }

    private StaticPageDto mapToDto(StaticPage staticPage) {
        return StaticPageDto.builder()
                .id(staticPage.getId())
                .slug(staticPage.getSlug())
                .title(staticPage.getTitle())
                .content(staticPage.getContent())
                .metaDescription(staticPage.getMetaDescription())
                .metaKeywords(staticPage.getMetaKeywords())
                .active(staticPage.getActive())
                .displayOrder(staticPage.getDisplayOrder())
                .createdAt(staticPage.getCreatedAt())
                .updatedAt(staticPage.getUpdatedAt())
                .build();
    }
}

