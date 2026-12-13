package com.evan.careerflow.dtos;

import java.util.List;

public record CandidateAnalysisResponse(
        int fitScore,
        String recommendation,
        String executiveSummary,
        List<String> keyStrengths,
        List<String> potentialRedFlags,
        List<String> suggestedInterviewQuestions
) {}
