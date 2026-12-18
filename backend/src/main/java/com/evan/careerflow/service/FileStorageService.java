package com.evan.careerflow.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.URLConnection;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_FILE_BYTES = 5L * 1024 * 1024; // 5 MB

    private static final Set<String> RESUME_EXTS = Set.of(".pdf", ".docx");
    private static final Set<String> RESUME_TYPES = Set.of(
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private static final Set<String> IMAGE_EXTS = Set.of(".jpg", ".jpeg", ".png", ".webp");
    private static final Set<String> IMAGE_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp"
    );

    private final Cloudinary cloudinary;
    private final String cloudName;

    public FileStorageService(Cloudinary cloudinary, @Value("${cloudinary.cloud-name}") String cloudName) {
        this.cloudinary = cloudinary;
        this.cloudName = cloudName;
    }

    public String storeResume(MultipartFile file) {
        byte[] bytes = validateAndReadResume(file);
        String ext = getExtension(file.getOriginalFilename());
        // Keep .pdf/.docx in public_id for "raw" uploads so the URL ends with the extension
        String publicId = "careerflow/resumes/" + UUID.randomUUID() + ext;
        return upload(bytes, publicId, "raw");
    }

    public String storeProfileImage(MultipartFile file) {
        byte[] bytes = validateAndRead(file, IMAGE_EXTS, IMAGE_TYPES,
                "Only JPG, JPEG, PNG, and WEBP images are allowed");
        // Omit extension for "image" uploads; Cloudinary adds it automatically
        String publicId = "careerflow/profiles/" + UUID.randomUUID();
        return upload(bytes, publicId, "image");
    }

    public byte[] validateAndReadResume(MultipartFile file) {
        return validateAndRead(file, RESUME_EXTS, RESUME_TYPES,
                "Only PDF and DOCX resume files are allowed");
    }

    public byte[] downloadResumeBytes(String fileUrl) {
        String allowedPrefix = "https://res.cloudinary.com/" + cloudName + "/";
        if (fileUrl == null || !fileUrl.trim().startsWith(allowedPrefix)) {
            throw new IllegalArgumentException("Invalid or old local resume URL. Please re-upload your resume.");
        }
        try {
            URLConnection conn = URI.create(fileUrl.trim()).toURL().openConnection();
            conn.setConnectTimeout(10_000);
            conn.setReadTimeout(15_000);
            try (InputStream in = conn.getInputStream()) {
                return in.readAllBytes();
            }
        } catch (IOException e) {
            throw new RuntimeException(
                    "Failed to download resume. Check 'Allow delivery of PDF and ZIP files' in Cloudinary Security settings.", e);
        }
    }

    private byte[] validateAndRead(MultipartFile file, Set<String> exts, Set<String> types, String errorMsg) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }
        if (file.getSize() > MAX_FILE_BYTES) {
            throw new IllegalArgumentException("File must be 5 MB or smaller");
        }
        if (!exts.contains(getExtension(file.getOriginalFilename()))) {
            throw new IllegalArgumentException(errorMsg);
        }
        String contentType = file.getContentType();
        if (contentType != null && !contentType.isBlank()) {
            String cleanType = contentType.split(";")[0].trim().toLowerCase();
            if (!types.contains(cleanType)) {
                throw new IllegalArgumentException(errorMsg);
            }
        }
        try {
            return file.getBytes();
        } catch (IOException e) {
            throw new RuntimeException("Failed to read uploaded file", e);
        }
    }

    private String upload(byte[] bytes, String publicId, String resourceType) {
        try {
            Map<?, ?> result = cloudinary.uploader().upload(
                    bytes, ObjectUtils.asMap("public_id", publicId, "resource_type", resourceType)
            );
            Object url = result.get("secure_url");
            if (url == null) {
                throw new RuntimeException("Cloudinary did not return a URL");
            }
            return url.toString();
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload file to Cloudinary", e);
        }
    }

    private String getExtension(String filename) {
        if (filename == null) return "";
        int dot = filename.lastIndexOf('.');
        return dot >= 0 ? filename.substring(dot).toLowerCase() : "";
    }
}
