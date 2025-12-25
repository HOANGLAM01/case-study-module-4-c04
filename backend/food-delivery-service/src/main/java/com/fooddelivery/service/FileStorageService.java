package com.fooddelivery.service;

import com.fooddelivery.exception.BusinessException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
public class FileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "gif", "webp");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp"
    );

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    @Value("${file.upload-base-url:}")
    private String uploadBaseUrl;

    private Path fileStorageLocation;

    @PostConstruct
    public void init() {
        this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        
        try {
            Files.createDirectories(this.fileStorageLocation);
            log.info("Upload directory created at: {}", this.fileStorageLocation);
        } catch (Exception ex) {
            log.error("Could not create upload directory", ex);
            throw new BusinessException("Could not create upload directory");
        }
    }

    public String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Cannot upload empty file");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BusinessException("File size exceeds the maximum allowed limit of 10MB");
        }

        String originalFileName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "");
        if (!StringUtils.hasText(originalFileName)) {
            throw new BusinessException("File name cannot be empty");
        }

        if (originalFileName.contains("..")) {
            throw new BusinessException("Invalid filename: " + originalFileName);
        }

        String fileExtension = extractExtension(originalFileName);
        validateFileType(fileExtension, file.getContentType());

        try {
            String newFileName = UUID.randomUUID() + "." + fileExtension;
            Path targetLocation = this.fileStorageLocation.resolve(newFileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            log.info("File stored successfully: {}", newFileName);
            return newFileName;

        } catch (IOException ex) {
            log.error("Could not store file: {}", originalFileName, ex);
            throw new BusinessException("Could not store file: " + originalFileName);
        }
    }

    public void deleteFile(String fileIdentifier) {
        String fileName = normalizeFileName(fileIdentifier);
        if (!StringUtils.hasText(fileName)) {
            return;
        }

        try {
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
            if (Files.deleteIfExists(filePath)) {
                log.info("File deleted successfully: {}", fileName);
            } else {
                log.debug("File not found for deletion: {}", fileName);
            }
        } catch (IOException ex) {
            log.error("Could not delete file: {}", fileIdentifier, ex);
        }
    }

    public String getFileUrl(String fileIdentifier) {
        if (!StringUtils.hasText(fileIdentifier)) {
            return null;
        }

        if (isExternalUrl(fileIdentifier)) {
            return fileIdentifier;
        }

        String fileName = normalizeFileName(fileIdentifier);
        if (!StringUtils.hasText(fileName)) {
            return null;
        }

        String relativePath = "/uploads/" + fileName;
        String baseUrl = sanitizeBaseUrl();
        if (StringUtils.hasText(baseUrl)) {
            return baseUrl + relativePath;
        }
        return relativePath;
    }

    public String resolveStoredPath(String incomingPath) {
        if (!StringUtils.hasText(incomingPath)) {
            return null;
        }

        String trimmed = incomingPath.trim();
        if (!StringUtils.hasText(trimmed)) {
            return null;
        }

        if (isExternalUrl(trimmed)) {
            String normalized = normalizeFileName(trimmed);
            if (StringUtils.hasText(normalized)) {
                return normalized;
            }
            return trimmed;
        }

        if (trimmed.startsWith("/uploads/")) {
            trimmed = trimmed.substring("/uploads/".length());
        } else if (trimmed.startsWith("uploads/")) {
            trimmed = trimmed.substring("uploads/".length());
        } else {
            String baseUrl = sanitizeBaseUrl();
            if (StringUtils.hasText(baseUrl) && trimmed.startsWith(baseUrl + "/uploads/")) {
                trimmed = trimmed.substring((baseUrl + "/uploads/").length());
            } else {
                int uploadsIndex = trimmed.indexOf("/uploads/");
                if (uploadsIndex >= 0) {
                    trimmed = trimmed.substring(uploadsIndex + "/uploads/".length());
                }
            }
        }

        return extractFileName(trimmed);
    }

    public Path getFileStorageLocation() {
        return fileStorageLocation;
    }

    public String normalizeFileName(String fileIdentifier) {
        if (!StringUtils.hasText(fileIdentifier)) {
            return null;
        }

        String trimmed = fileIdentifier.trim();
        if (!StringUtils.hasText(trimmed)) {
            return null;
        }

        if (isExternalUrl(trimmed)) {
            String baseUrl = sanitizeBaseUrl();
            if (StringUtils.hasText(baseUrl) && trimmed.startsWith(baseUrl + "/uploads/")) {
                trimmed = trimmed.substring((baseUrl + "/uploads/").length());
            } else {
                int uploadsIndex = trimmed.indexOf("/uploads/");
                if (uploadsIndex >= 0) {
                    trimmed = trimmed.substring(uploadsIndex + "/uploads/".length());
                } else {
                    return null;
                }
            }
        }

        return extractFileName(trimmed);
    }

    private void validateFileType(String extension, String contentType) {
        String normalizedExtension = extension.toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXTENSIONS.contains(normalizedExtension)) {
            throw new BusinessException("Unsupported image type: ." + extension);
        }

        if (contentType != null) {
            String normalizedContentType = contentType.toLowerCase(Locale.ROOT);
            if (!normalizedContentType.startsWith("image/")) {
                throw new BusinessException("Only image files are allowed");
            }

            if (!ALLOWED_CONTENT_TYPES.contains(normalizedContentType)) {
                log.warn("Received uncommon image content type: {}", contentType);
            }
        }
    }

    private String extractExtension(String fileName) {
        int lastDotIndex = fileName.lastIndexOf('.') + 1;
        if (lastDotIndex <= 0 || lastDotIndex >= fileName.length()) {
            throw new BusinessException("File must have a valid extension");
        }
        return fileName.substring(lastDotIndex).toLowerCase(Locale.ROOT);
    }

    private String extractFileName(String fileIdentifier) {
        String cleaned = fileIdentifier.trim().replace("\\", "/");

        int queryIndex = cleaned.indexOf('?');
        if (queryIndex >= 0) {
            cleaned = cleaned.substring(0, queryIndex);
        }

        if (cleaned.contains("/")) {
            cleaned = cleaned.substring(cleaned.lastIndexOf('/') + 1);
        }

        return cleaned;
    }

    private boolean isExternalUrl(String value) {
        String lower = value.toLowerCase(Locale.ROOT);
        return lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("data:");
    }

    private String sanitizeBaseUrl() {
        if (!StringUtils.hasText(uploadBaseUrl)) {
            return "";
        }
        String trimmed = uploadBaseUrl.trim();
        if (trimmed.endsWith("/")) {
            return trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }
}

