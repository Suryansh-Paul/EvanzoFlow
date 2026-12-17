package com.evan.careerflow.service;

import com.evan.careerflow.dtos.ProfileResponse;
import com.evan.careerflow.dtos.ProfileUpdateRequest;
import com.evan.careerflow.exceptionhandling.ResourceNotFoundException;
import com.evan.careerflow.models.Role;
import com.evan.careerflow.models.Skill;
import com.evan.careerflow.models.User;
import com.evan.careerflow.repo.SkillRepo;
import com.evan.careerflow.repo.UserRepo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ProfileService {

    private final UserRepo userRepo;
    private final SkillRepo skillRepo;

    @Value("${app.upload.dir:C:/Projects/Careerflow/uploads}")
    private String uploadDir;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    public ProfileService(UserRepo userRepo, SkillRepo skillRepo) {
        this.userRepo = userRepo;
        this.skillRepo = skillRepo;
    }

    public ProfileResponse getMyProfile(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return mapToResponse(user);
    }

    public ProfileResponse updateProfile(String email, ProfileUpdateRequest request) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        applyProfileUpdates(user, request);
        User updatedUser = userRepo.save(user);
        return mapToResponse(updatedUser);
    }

    public ProfileResponse completeOnboarding(String email, ProfileUpdateRequest request) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        applyProfileUpdates(user, request);

        if (user.getRole() == Role.CANDIDATE) {
            if (isBlank(user.getHighestEducation()) || isBlank(user.getCollegeName())) {
                throw new IllegalArgumentException("Highest education and college name are required to complete candidate onboarding");
            }
        } else if (user.getRole() == Role.EMPLOYER) {
            if (isBlank(user.getRecruiterTitle())) {
                throw new IllegalArgumentException("Recruiter title is required to complete employer onboarding");
            }
        }

        user.setOnboarded(true);
        User updatedUser = userRepo.save(user);
        return mapToResponse(updatedUser);
    }

    public ProfileResponse uploadProfilePicture(String email, MultipartFile file) throws IOException {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String rawName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "profile.jpg";
        String originalFilename = StringUtils.cleanPath(rawName);
        String extension = "";
        int dotIndex = originalFilename.lastIndexOf(".");
        if (dotIndex >= 0) {
            extension = originalFilename.substring(dotIndex);
        }

        String newFilename = UUID.randomUUID().toString() + extension;
        Path filePath = uploadPath.resolve(newFilename).normalize();

        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        String cleanBaseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        String fileDownloadUri = cleanBaseUrl + "/uploads/" + newFilename;

        user.setProfileImageUrl(fileDownloadUri);
        User updatedUser = userRepo.save(user);

        return mapToResponse(updatedUser);
    }

    public void deleteMyAccount(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        userRepo.delete(user);
    }

    // --- Helpers ---

    private void applyProfileUpdates(User user, ProfileUpdateRequest req) {
        if (req.getName() != null && !req.getName().isBlank()) user.setName(req.getName());
        if (req.getProfileImageUrl() != null) user.setProfileImageUrl(req.getProfileImageUrl());
        if (req.getHeadline() != null) user.setHeadline(req.getHeadline());
        if (req.getBio() != null) user.setBio(req.getBio());
        if (req.getLocation() != null) user.setLocation(req.getLocation());
        if (req.getPhoneNumber() != null) user.setPhoneNumber(req.getPhoneNumber());

        if (req.getSkillIds() != null && !req.getSkillIds().isEmpty()) {
            List<Skill> skills = skillRepo.findAllById(req.getSkillIds());
            user.setSkills(skills);
        }

        if (user.getRole() == Role.CANDIDATE) {
            if (req.getTenthPercentage() != null) user.setTenthPercentage(req.getTenthPercentage());
            if (req.getTwelfthPercentage() != null) user.setTwelfthPercentage(req.getTwelfthPercentage());
            if (req.getSchoolName() != null) user.setSchoolName(req.getSchoolName());
            if (req.getHighestEducation() != null) user.setHighestEducation(req.getHighestEducation());
            if (req.getCollegeName() != null) user.setCollegeName(req.getCollegeName());
            if (req.getCurrentCgpa() != null) user.setCurrentCgpa(req.getCurrentCgpa());
            if (req.getGraduationYear() != null) user.setGraduationYear(req.getGraduationYear());
            if (req.getResumeLink() != null) user.setResumeLink(req.getResumeLink());
            if (req.getGithubUrl() != null) user.setGithubUrl(req.getGithubUrl());
            if (req.getLinkedinUrl() != null) user.setLinkedinUrl(req.getLinkedinUrl());
            if (req.getPortfolioUrl() != null) user.setPortfolioUrl(req.getPortfolioUrl());
        } else if (user.getRole() == Role.EMPLOYER) {
            if (req.getRecruiterTitle() != null) user.setRecruiterTitle(req.getRecruiterTitle());
        }
    }

    private int calculateProfileCompletion(User user) {
        int filled = 0;
        int total;

        if (user.getRole() == Role.EMPLOYER) {
            total = 6;
            if (!isBlank(user.getName())) filled++;
            if (!isBlank(user.getHeadline())) filled++;
            if (!isBlank(user.getBio())) filled++;
            if (!isBlank(user.getLocation())) filled++;
            if (!isBlank(user.getPhoneNumber())) filled++;
            if (!isBlank(user.getRecruiterTitle())) filled++;
        } else {
            total = 12;
            if (!isBlank(user.getName())) filled++;
            if (!isBlank(user.getHeadline())) filled++;
            if (!isBlank(user.getBio())) filled++;
            if (!isBlank(user.getLocation())) filled++;
            if (!isBlank(user.getPhoneNumber())) filled++;
            if (user.getTenthPercentage() != null) filled++;
            if (user.getTwelfthPercentage() != null) filled++;
            if (!isBlank(user.getHighestEducation())) filled++;
            if (!isBlank(user.getCollegeName())) filled++;
            if (user.getCurrentCgpa() != null) filled++;
            if (user.getGraduationYear() != null) filled++;
            if (!isBlank(user.getResumeLink())) filled++;
        }

        return (int) Math.round((filled * 100.0) / total);
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private ProfileResponse mapToResponse(User user) {
        ProfileResponse response = new ProfileResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().name());
        response.setOnboarded(user.isOnboarded());
        response.setProfileCompletionPercentage(calculateProfileCompletion(user));

        response.setProfileImageUrl(user.getProfileImageUrl());
        response.setHeadline(user.getHeadline());
        response.setBio(user.getBio());
        response.setLocation(user.getLocation());
        response.setPhoneNumber(user.getPhoneNumber());

        response.setTenthPercentage(user.getTenthPercentage());
        response.setTwelfthPercentage(user.getTwelfthPercentage());
        response.setSchoolName(user.getSchoolName());
        response.setHighestEducation(user.getHighestEducation());
        response.setCollegeName(user.getCollegeName());
        response.setCurrentCgpa(user.getCurrentCgpa());
        response.setGraduationYear(user.getGraduationYear());
        response.setResumeLink(user.getResumeLink());
        response.setGithubUrl(user.getGithubUrl());
        response.setLinkedinUrl(user.getLinkedinUrl());
        response.setPortfolioUrl(user.getPortfolioUrl());

        response.setRecruiterTitle(user.getRecruiterTitle());

        if (user.getSkills() != null) {
            List<String> skillNames = user.getSkills().stream()
                    .map(Skill::getName)
                    .collect(Collectors.toList());
            response.setSkills(skillNames);
        }

        return response;
    }
}
