package com.evan.careerflow.dtos;

import lombok.*;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class JobResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer id;
    private String title;
    private String description;
    private String location;
    private String jobType;
    private String workMode;
    private Double minSalary;
    private Double maxSalary;
    private String experienceRequired;
    private String requiredSkills;
    private Double minCgpa;
    private LocalDate applicationDeadline;
    private boolean active;
    private LocalDateTime createdAt;

    // Embedded Company Summary for Job Cards & Demo Landing Page
    private Integer companyId;
    private String companyName;
    private String companyLogoUrl;
    private boolean companyVerified;
}
