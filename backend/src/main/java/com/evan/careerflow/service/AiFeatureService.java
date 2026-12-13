package com.evan.careerflow.service;

import com.evan.careerflow.dtos.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.ObjectMapper;

@Service
public class AiFeatureService {

    private final GeminiService geminiService;
    private final PdfTextExtractorService pdfTextExtractorService;
    private final ObjectMapper objectMapper;

    public AiFeatureService(
            GeminiService geminiService,
            PdfTextExtractorService pdfTextExtractorService,
            ObjectMapper objectMapper) {
        this.geminiService = geminiService;
        this.pdfTextExtractorService = pdfTextExtractorService;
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

    public CandidateAnalysisResponse analyzeCandidate(MultipartFile file, String jobTitle, String jobDescription) {
        String resumeText = pdfTextExtractorService.extractText(file);

        if (resumeText.isBlank()) {
            throw new IllegalArgumentException("Could not extract readable text from the uploaded resume");
        }
        if (jobDescription == null || jobDescription.isBlank()) {
            throw new IllegalArgumentException("Job description cannot be empty");
        }

        String prompt = """
                You are a senior technical hiring manager screening a candidate for the role of: %s
                Evaluate the candidate's resume against the job description and produce a concise screening brief.
                
                Job Description:
                %s
                
                Candidate Resume:
                %s
                
                Return ONLY a valid JSON object matching this exact structure:
                {
                  "fitScore": 0,
                  "recommendation": "Strong Hire | Interview | Maybe | Reject",
                  "executiveSummary": "2-3 sentence recruiter-ready summary of the candidate's fit",
                  "keyStrengths": ["strength 1", "strength 2", "strength 3"],
                  "potentialRedFlags": ["red flag or gap 1", "red flag or gap 2"],
                  "suggestedInterviewQuestions": ["targeted technical question 1", "targeted technical question 2", "targeted technical question 3"]
                }
                Rules:
                - fitScore must be an integer between 0 and 100.
                - recommendation must be one of: "Strong Hire", "Interview", "Maybe", or "Reject".
                - Make suggestedInterviewQuestions specific to projects, skills, or gaps found in this resume.
                """.formatted(jobTitle, jobDescription, resumeText);

        String jsonResponse = geminiService.generateJson(prompt);
        return objectMapper.readValue(jsonResponse, CandidateAnalysisResponse.class);
    }

    public JobGapAnalysisResponse analyzeJobGap(MultipartFile file, String jobDescription) {
        String resumeText = pdfTextExtractorService.extractText(file);

        if (resumeText.isBlank()) {
            throw new IllegalArgumentException("Could not extract readable text from the uploaded resume");
        }
        if (jobDescription == null || jobDescription.isBlank()) {
            throw new IllegalArgumentException("Job description cannot be empty");
        }

        String prompt = """
                You are an expert technical recruiter and career coach.
                Compare the candidate's resume against the provided job description and perform a detailed gap analysis.
                
                Job Description:
                %s
                
                Candidate Resume:
                %s
                
                Return ONLY a valid JSON object matching this exact structure:
                {
                  "matchPercentage": 0,
                  "verdict": "Strong Match | Moderate Match | Low Match",
                  "matchedSkills": ["skill1", "skill2", "skill3"],
                  "missingSkills": ["missingSkill1", "missingSkill2"],
                  "experienceGaps": ["gap 1", "gap 2"],
                  "resumeTailoringTips": ["actionable tip 1", "actionable tip 2", "actionable tip 3"]
                }
                Rules:
                - matchPercentage must be an integer between 0 and 100.
                - verdict must be one of: "Strong Match", "Moderate Match", or "Low Match".
                - Keep points specific to this resume and job description.
                """.formatted(jobDescription, resumeText);

        String jsonResponse = geminiService.generateJson(prompt);
        return objectMapper.readValue(jsonResponse, JobGapAnalysisResponse.class);
    }
    public ResumeScoreResponse scoreResume(MultipartFile file, String targetRole) {
        String resumeText = pdfTextExtractorService.extractText(file);

        if (resumeText.isBlank()) {
            throw new IllegalArgumentException("Could not extract readable text from the uploaded PDF");
        }

        String prompt = """
                You are an expert ATS (Applicant Tracking System) evaluator and senior tech recruiter.
                Evaluate the following resume for the target role: %s
                
                Resume Text:
                %s
                
                Return ONLY a valid JSON object matching this exact structure:
                {
                  "overallScore": 0,
                  "atsScore": 0,
                  "strengths": ["strength 1", "strength 2", "strength 3"],
                  "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
                  "missingKeywords": ["keyword1", "keyword2", "keyword3", "keyword4"],
                  "improvementTips": ["actionable tip 1", "actionable tip 2", "actionable tip 3"]
                }
                Scoring rules:
                - overallScore and atsScore must be integers between 0 and 100.
                - Be honest, specific, and concise.
                """.formatted(targetRole, resumeText);

        String jsonResponse = geminiService.generateJson(prompt);
        return objectMapper.readValue(jsonResponse, ResumeScoreResponse.class);
    }
}