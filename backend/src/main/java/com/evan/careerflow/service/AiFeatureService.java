package com.evan.careerflow.service;

import com.evan.careerflow.dtos.*;
import com.evan.careerflow.models.Application;
import com.evan.careerflow.models.Job;
import com.evan.careerflow.models.Resume;
import com.evan.careerflow.models.User;
import com.evan.careerflow.repo.ApplicationRepo;
import com.evan.careerflow.repo.JobRepo;
import com.evan.careerflow.repo.ResumeRepo;
import com.evan.careerflow.repo.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.ObjectMapper;

@Service
public class AiFeatureService {

    private final GeminiService geminiService;
    private final PdfTextExtractorService pdfTextExtractorService;
    private final ObjectMapper objectMapper;
    private final ApplicationRepo applicationRepo;
    private final JobRepo jobRepo;
    private final ResumeRepo resumeRepo;
    private final UserRepo userRepo;
    private final FileStorageService fileStorageService;

    public AiFeatureService(
            GeminiService geminiService,
            PdfTextExtractorService pdfTextExtractorService,
            ObjectMapper objectMapper,
            ApplicationRepo applicationRepo,
            JobRepo jobRepo,
            ResumeRepo resumeRepo,
            UserRepo userRepo,
            FileStorageService fileStorageService) {
        this.geminiService = geminiService;
        this.pdfTextExtractorService = pdfTextExtractorService;
        this.objectMapper = objectMapper;
        this.applicationRepo = applicationRepo;
        this.jobRepo = jobRepo;
        this.resumeRepo = resumeRepo;
        this.userRepo = userRepo;
        this.fileStorageService = fileStorageService;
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

        return executeCandidateAnalysisPrompt(resumeText, jobTitle, jobDescription);
    }

    public CandidateAnalysisResponse analyzeApplication(Integer applicationId) {
        Application application = applicationRepo.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found with ID: " + applicationId));

        Job job = application.getJob();
        if (job == null) {
            throw new IllegalArgumentException("Associated job not found for application ID: " + applicationId);
        }

        String fileUrlUsed = application.getResumeLink();
        byte[] resumeBytes;
        try {
            resumeBytes = fileStorageService.downloadResumeBytes(fileUrlUsed);
        } catch (IllegalArgumentException ex) {
            Resume latestResume = resumeRepo.findTopByUserIdOrderByUploadedAtDesc(application.getCandidate().getId())
                    .orElseThrow(() -> new IllegalArgumentException("No valid stored resume file found for this applicant"));
            fileUrlUsed = latestResume.getFileUrl();
            resumeBytes = fileStorageService.downloadResumeBytes(fileUrlUsed);
        }

        String resumeText = pdfTextExtractorService.extractTextFromBytes(resumeBytes, fileUrlUsed);
        if (resumeText.isBlank()) {
            throw new IllegalArgumentException("Could not extract readable text from the applicant's resume");
        }

        String fullJobDescription = buildJobContext(job);
        return executeCandidateAnalysisPrompt(resumeText, job.getTitle(), fullJobDescription);
    }

    public JobGapAnalysisResponse analyzeJobGap(MultipartFile file, String jobDescription) {
        String resumeText = pdfTextExtractorService.extractText(file);

        if (resumeText.isBlank()) {
            throw new IllegalArgumentException("Could not extract readable text from the uploaded resume");
        }
        if (jobDescription == null || jobDescription.isBlank()) {
            throw new IllegalArgumentException("Job description cannot be empty");
        }

        return executeJobGapPrompt(resumeText, jobDescription);
    }

    public JobGapAnalysisResponse analyzeJobGapForJob(Integer jobId, Integer resumeId, String userEmail) {
        User candidate = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));

        Job job = jobRepo.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found with ID: " + jobId));

        Resume resume;
        if (resumeId != null) {
            resume = resumeRepo.findById(resumeId)
                    .orElseThrow(() -> new IllegalArgumentException("Resume not found with ID: " + resumeId));
            if (!resume.getUser().getId().equals(candidate.getId())) {
                throw new IllegalArgumentException("You do not have permission to use this resume");
            }
        } else {
            resume = resumeRepo.findTopByUserIdOrderByUploadedAtDesc(candidate.getId())
                    .orElseThrow(() -> new IllegalArgumentException("No uploaded resume found. Please upload a resume first."));
        }

        byte[] resumeBytes = fileStorageService.downloadResumeBytes(resume.getFileUrl());
        String resumeText = pdfTextExtractorService.extractTextFromBytes(resumeBytes, resume.getFileUrl());

        if (resumeText.isBlank()) {
            throw new IllegalArgumentException("Could not extract readable text from the saved resume");
        }

        String fullJobDescription = buildJobContext(job);
        return executeJobGapPrompt(resumeText, fullJobDescription);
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

    private CandidateAnalysisResponse executeCandidateAnalysisPrompt(String resumeText, String jobTitle, String jobDescription) {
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

    private JobGapAnalysisResponse executeJobGapPrompt(String resumeText, String jobDescription) {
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

    private String buildJobContext(Job job) {
        String skills = (job.getRequiredSkills() != null && !job.getRequiredSkills().isBlank())
                ? "\nRequired Skills: " + job.getRequiredSkills()
                : "";
        String exp = (job.getExperienceRequired() != null && !job.getExperienceRequired().isBlank())
                ? "\nExperience Required: " + job.getExperienceRequired()
                : "";
        return "Title: " + job.getTitle() + exp + skills + "\n\nDescription:\n" + job.getDescription();
    }
}
