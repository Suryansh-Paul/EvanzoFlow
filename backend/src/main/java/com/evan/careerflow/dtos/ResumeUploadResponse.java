package com.evan.careerflow.dtos;

import java.time.LocalDateTime;

public record ResumeUploadResponse(
        Integer resumeId,
        String fileName,
        String fileUrl,
        LocalDateTime uploadedAt
) {}