package com.evan.careerflow.dtos;

import java.util.List;

public record JdGenerateResponse(
        String summary,
        List<String> responsibilities,
        List<String> requirements,
        List<String> niceToHave,
        List<String> suggestedSkills
) {}