package com.evan.careerflow.controller;

import com.evan.careerflow.dtos.*;
import com.evan.careerflow.service.AiFeatureService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiFeatureService aiFeatureService;

    public AiController(AiFeatureService aiFeatureService) {
        this.aiFeatureService = aiFeatureService;
    }

    @PostMapping("/generate-jd")
    public ResponseEntity<JdGenerateResponse> generateJobDescription(@RequestBody JdGenerateRequest request) {
        return ResponseEntity.ok(aiFeatureService.generateJobDescription(request));
    }

    @PostMapping(value = "/score-resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeScoreResponse> scoreResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "targetRole", defaultValue = "Software Engineer") String targetRole) {
        return ResponseEntity.ok(aiFeatureService.scoreResume(file, targetRole));
    }

    @PostMapping(value = "/analyze-candidate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CandidateAnalysisResponse> analyzeCandidate(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "jobTitle", defaultValue = "Software Engineer") String jobTitle,
            @RequestParam("jobDescription") String jobDescription) {
        return ResponseEntity.ok(aiFeatureService.analyzeCandidate(file, jobTitle, jobDescription));
    }

    @PostMapping("/analyze-application/{applicationId}")
    public ResponseEntity<CandidateAnalysisResponse> analyzeApplication(
            @PathVariable Integer applicationId) {
        return ResponseEntity.ok(aiFeatureService.analyzeApplication(applicationId));
    }

    @PostMapping(value = "/job-gap", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<JobGapAnalysisResponse> analyzeJobGap(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobDescription") String jobDescription) {
        return ResponseEntity.ok(aiFeatureService.analyzeJobGap(file, jobDescription));
    }

    @PostMapping("/job-gap/{jobId}")
    public ResponseEntity<JobGapAnalysisResponse> analyzeJobGapForJob(
            @PathVariable Integer jobId,
            @RequestParam(value = "resumeId", required = false) Integer resumeId,
            Authentication authentication) {
        return ResponseEntity.ok(
                aiFeatureService.analyzeJobGapForJob(jobId, resumeId, authentication.getName())
        );
    }
}