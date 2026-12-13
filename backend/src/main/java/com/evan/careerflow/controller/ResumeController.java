package com.evan.careerflow.controller;

import com.evan.careerflow.dtos.ResumeRequest;
import com.evan.careerflow.dtos.ResumeResponse;
import com.evan.careerflow.dtos.ResumeUploadResponse;
import com.evan.careerflow.models.Resume;
import com.evan.careerflow.models.User;
import com.evan.careerflow.repo.ResumeRepo;
import com.evan.careerflow.repo.UserRepo;
import com.evan.careerflow.service.FileStorageService;
import com.evan.careerflow.service.ResumeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api")
public class ResumeController {

    private final ResumeService resumeService;
    private final FileStorageService fileStorageService;
    private final ResumeRepo resumeRepo;
    private final UserRepo userRepo;

    public ResumeController(
            ResumeService resumeService,
            FileStorageService fileStorageService,
            ResumeRepo resumeRepo,
            UserRepo userRepo) {
        this.resumeService = resumeService;
        this.fileStorageService = fileStorageService;
        this.resumeRepo = resumeRepo;
        this.userRepo = userRepo;
    }

    @GetMapping("/resumes")
    public ResponseEntity<List<ResumeResponse>> getAllResumes() {
        return new ResponseEntity<>(
                resumeService.getAllResumes(),
                HttpStatus.OK
        );
    }

    @GetMapping("/resume/{id}")
    public ResponseEntity<ResumeResponse> getResumeById(@PathVariable int id) {
        return new ResponseEntity<>(
                resumeService.getResumeById(id),
                HttpStatus.OK
        );
    }

    @PostMapping("/resume")
    public ResponseEntity<ResumeResponse> createResume(@Valid @RequestBody ResumeRequest request) {
        ResumeResponse savedResume = resumeService.createResume(request);
        return new ResponseEntity<>(
                savedResume,
                HttpStatus.CREATED
        );
    }

    @PostMapping(value = "/resume/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeUploadResponse> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        User user = userRepo.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));

        String storedPath = fileStorageService.storeResume(file);

        Resume resume = new Resume();
        resume.setFileName(file.getOriginalFilename());
        resume.setFileUrl(storedPath);
        resume.setUser(user);

        Resume saved = resumeRepo.save(resume);

        ResumeUploadResponse response = new ResumeUploadResponse(
                saved.getId(),
                saved.getFileName(),
                saved.getFileUrl(),
                saved.getUploadedAt()
        );

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PutMapping("/resume/{id}")
    public ResponseEntity<ResumeResponse> updateResume(@PathVariable int id, @Valid @RequestBody ResumeRequest request) {
        ResumeResponse updatedResume = resumeService.updateResume(id, request);
        return new ResponseEntity<>(
                updatedResume,
                HttpStatus.OK
        );
    }

    @DeleteMapping("/resume/{id}")
    public ResponseEntity<String> deleteResume(@PathVariable int id) {
        resumeService.deleteResume(id);
        return new ResponseEntity<>(
                "Resume deleted successfully",
                HttpStatus.OK
        );
    }
}