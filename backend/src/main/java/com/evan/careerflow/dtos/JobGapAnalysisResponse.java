package com.evan.careerflow.dtos;

import java.util.List;

public record JobGapAnalysisResponse(
        int matchPercentage,
        String verdict,
        List<String> matchedSkills,
        List<String> missingSkills,
        List<String> experienceGaps,
        List<String> resumeTailoringTips
) {}