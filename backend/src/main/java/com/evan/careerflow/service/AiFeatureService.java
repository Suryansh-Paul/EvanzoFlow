package com.evan.careerflow.service;

import com.evan.careerflow.dtos.JdGenerateRequest;
import com.evan.careerflow.dtos.JdGenerateResponse;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper; // If red, delete and press Alt + Enter on ObjectMapper

@Service
public class AiFeatureService {

    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    public AiFeatureService(GeminiService geminiService, ObjectMapper objectMapper) {
        this.geminiService = geminiService;
        this.objectMapper = objectMapper;
    }

    public JdGenerateResponse generateJobDescription(JdGenerateRequest request) {
        String prompt = """
                You are an expert technical recruiter. Generate a clear, professional, ATS-friendly job description.
                
                Job Title: %s
                Company: %s
                Experience Level: %s
                Work Mode: %s
                Required Skills: %s
                
                Return ONLY a valid JSON object matching this exact structure:
                {
                  "summary": "2-3 sentence engaging role overview",
                  "responsibilities": ["bullet 1", "bullet 2", "bullet 3", "bullet 4", "bullet 5"],
                  "requirements": ["bullet 1", "bullet 2", "bullet 3", "bullet 4"],
                  "niceToHave": ["bullet 1", "bullet 2", "bullet 3"],
                  "suggestedSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"]
                }
                """.formatted(
                request.jobTitle(),
                request.companyName(),
                request.experienceLevel(),
                request.workMode(),
                String.join(", ", request.skills())
        );

        String jsonResponse = geminiService.generateJson(prompt);
        return objectMapper.readValue(jsonResponse, JdGenerateResponse.class);
    }
}