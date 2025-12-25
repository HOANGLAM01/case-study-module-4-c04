package com.fooddelivery.controller;

import com.fooddelivery.dto.ApiResponse;
import com.fooddelivery.dto.request.CreateStaticPageRequest;
import com.fooddelivery.dto.response.StaticPageDto;
import com.fooddelivery.service.StaticPageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/static-pages")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class StaticPageController {

    private final StaticPageService staticPageService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<StaticPageDto>>> getAllStaticPages() {
        log.info("GET /api/static-pages - Get all static pages");
        List<StaticPageDto> pages = staticPageService.getAllStaticPages();
        return ResponseEntity.ok(ApiResponse.success(pages));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<StaticPageDto>>> getActiveStaticPages() {
        log.info("GET /api/static-pages/active - Get active static pages");
        List<StaticPageDto> pages = staticPageService.getActiveStaticPages();
        return ResponseEntity.ok(ApiResponse.success(pages));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StaticPageDto>> getStaticPageById(@PathVariable Long id) {
        log.info("GET /api/static-pages/{} - Get static page by id", id);
        StaticPageDto page = staticPageService.getStaticPageById(id);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<StaticPageDto>> getStaticPageBySlug(@PathVariable String slug) {
        log.info("GET /api/static-pages/slug/{} - Get static page by slug", slug);
        StaticPageDto page = staticPageService.getStaticPageBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StaticPageDto>> createStaticPage(
            @Valid @RequestBody CreateStaticPageRequest request) {
        log.info("POST /api/static-pages - Create static page");
        StaticPageDto page = staticPageService.createStaticPage(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(page));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StaticPageDto>> updateStaticPage(
            @PathVariable Long id,
            @Valid @RequestBody CreateStaticPageRequest request) {
        log.info("PUT /api/static-pages/{} - Update static page", id);
        StaticPageDto page = staticPageService.updateStaticPage(id, request);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteStaticPage(@PathVariable Long id) {
        log.info("DELETE /api/static-pages/{} - Delete static page", id);
        staticPageService.deleteStaticPage(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}

