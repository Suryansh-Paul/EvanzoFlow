package com.evan.careerflow.dtos;

import java.util.List;

public record ResumeScoreResponse(
        int overallScore,
        int atsScore,
        List<String> strengths,
        List<String> weaknesses,
        List<String> missingKeywords,
        List<String> improvementTips
) {}