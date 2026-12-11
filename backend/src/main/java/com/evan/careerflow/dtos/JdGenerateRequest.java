package com.evan.careerflow.dtos;

import java.util.List;

public record JdGenerateRequest(
        String jobTitle,
        String companyName,
        String experienceLevel,
        String workMode,
        List<String> skills
) {}