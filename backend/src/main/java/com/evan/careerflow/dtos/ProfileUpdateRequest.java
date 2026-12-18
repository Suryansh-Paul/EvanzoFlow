package com.evan.careerflow.dtos;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ProfileUpdateRequest {

    @Size(max = 100, message = "Name cannot exceed 100 characters")
    private String name;

    @Size(max = 500, message = "Profile image URL cannot exceed 500 characters")
    private String profileImageUrl;

    @Size(max = 150, message = "Headline cannot exceed 150 characters")
    private String headline;

    @Size(max = 2000, message = "Bio cannot exceed 2000 characters")
    private String bio;

    @Size(max = 150, message = "Location cannot exceed 150 characters")
    private String location;

    @Pattern(
            regexp = "^$|^\\+?[1-9]\\d{6,14}$",
            message = "Enter a valid phone number (7–15 digits, optional leading +, no spaces)"
    )
    private String phoneNumber;

    private List<Integer> skillIds;

    // --- Candidate Academic & Links ---
    @DecimalMin(value = "0.0", inclusive = false, message = "10th percentage must be greater than 0")
    @DecimalMax(value = "100.0", message = "10th percentage cannot exceed 100")
    private Double tenthPercentage;

    @DecimalMin(value = "0.0", inclusive = false, message = "12th percentage must be greater than 0")
    @DecimalMax(value = "100.0", message = "12th percentage cannot exceed 100")
    private Double twelfthPercentage;

    @Size(max = 150, message = "School name cannot exceed 150 characters")
    private String schoolName;

    @Size(max = 100, message = "Highest education cannot exceed 100 characters")
    private String highestEducation;

    @Size(max = 150, message = "College name cannot exceed 150 characters")
    private String collegeName;

    @DecimalMin(value = "0.0", inclusive = false, message = "CGPA must be greater than 0")
    @DecimalMax(value = "10.0", message = "CGPA cannot exceed 10")
    private Double currentCgpa;

    @Min(value = 1970, message = "Graduation year must be 1970 or later")
    @Max(value = 2035, message = "Graduation year cannot be after 2035")
    private Integer graduationYear;

    @Size(max = 500, message = "Resume link cannot exceed 500 characters")
    private String resumeLink;

    @Size(max = 500, message = "GitHub URL cannot exceed 500 characters")
    private String githubUrl;

    @Size(max = 500, message = "LinkedIn URL cannot exceed 500 characters")
    private String linkedinUrl;

    @Size(max = 500, message = "Portfolio URL cannot exceed 500 characters")
    private String portfolioUrl;

    // --- Employer Specific ---
    @Size(max = 100, message = "Recruiter title cannot exceed 100 characters")
    private String recruiterTitle;
}
