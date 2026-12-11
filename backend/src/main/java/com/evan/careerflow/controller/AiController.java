package com.evan.careerflow.controller;

import com.evan.careerflow.dtos.JdGenerateRequest;
import com.evan.careerflow.dtos.JdGenerateResponse;
import com.evan.careerflow.service.AiFeatureService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}