package com.evan.careerflow.service;

import com.evan.careerflow.dtos.JobRequest;
import com.evan.careerflow.dtos.JobResponse;
import com.evan.careerflow.exceptionhandling.ResourceNotFoundException;
import com.evan.careerflow.models.Company;
import com.evan.careerflow.models.Job;
import com.evan.careerflow.repo.CompanyRepo;
import com.evan.careerflow.repo.JobRepo;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

@Service
public class JobService {

    private final JobRepo jobRepo;
    private final CompanyRepo companyRepo;

    public JobService(JobRepo jobRepo, CompanyRepo companyRepo) {
        this.jobRepo = jobRepo;
        this.companyRepo = companyRepo;
    }

    @Cacheable(value = "jobs", key = "#page + '-' + #size")
    public Page<JobResponse> getAllJobs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return jobRepo.findAll(pageable).map(this::mapToResponse);
    }

    @Cacheable(value = "job", key = "#id")
    public JobResponse getJobById(int id) {
        Job job = jobRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + id));
        return mapToResponse(job);
    }

    @CacheEvict(value = "jobs", allEntries = true)
    public JobResponse createJob(JobRequest request, String employerEmail) {
        validateSalaryRange(request.getMinSalary(), request.getMaxSalary());

        Company company = companyRepo.findByOwnerEmail(employerEmail)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "You must register a company before posting a job"
                ));

        Job job = new Job();
        job.setTitle(request.getTitle().trim());
        job.setDescription(request.getDescription().trim());
        job.setLocation(request.getLocation().trim());
        job.setJobType(request.getJobType().trim());
        job.setWorkMode(request.getWorkMode().trim());
        job.setMinSalary(request.getMinSalary());
        job.setMaxSalary(request.getMaxSalary());
        job.setExperienceRequired(request.getExperienceRequired().trim());
        job.setRequiredSkills(request.getRequiredSkills().trim());
        job.setMinCgpa(request.getMinCgpa());
        job.setApplicationDeadline(request.getApplicationDeadline());
        job.setActive(request.getActive() == null || request.getActive());
        job.setCompany(company);

        Job savedJob = jobRepo.save(job);
        return mapToResponse(savedJob);
    }

    @Caching(evict = {
            @CacheEvict(value = "job", key = "#id"),
            @CacheEvict(value = "jobs", allEntries = true)
    })
    public JobResponse updateJob(int id, JobRequest request, String employerEmail) {
        validateSalaryRange(request.getMinSalary(), request.getMaxSalary());

        Job existingJob = jobRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + id));

        verifyOwnership(existingJob, employerEmail);

        existingJob.setTitle(request.getTitle().trim());
        existingJob.setDescription(request.getDescription().trim());
        existingJob.setLocation(request.getLocation().trim());
        existingJob.setJobType(request.getJobType().trim());
        existingJob.setWorkMode(request.getWorkMode().trim());
        existingJob.setMinSalary(request.getMinSalary());
        existingJob.setMaxSalary(request.getMaxSalary());
        existingJob.setExperienceRequired(request.getExperienceRequired().trim());
        existingJob.setRequiredSkills(request.getRequiredSkills().trim());
        existingJob.setMinCgpa(request.getMinCgpa());
        existingJob.setApplicationDeadline(request.getApplicationDeadline());
        if (request.getActive() != null) {
            existingJob.setActive(request.getActive());
        }

        Job updatedJob = jobRepo.save(existingJob);
        return mapToResponse(updatedJob);
    }

    @Caching(evict = {
            @CacheEvict(value = "job", key = "#id"),
            @CacheEvict(value = "jobs", allEntries = true)
    })
    public void deleteJob(int id, String employerEmail) {
        Job existingJob = jobRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + id));

        verifyOwnership(existingJob, employerEmail);

        jobRepo.delete(existingJob);
    }

    public Page<JobResponse> searchJobs(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return jobRepo.searchJobs(keyword, pageable).map(this::mapToResponse);
    }

    private void verifyOwnership(Job job, String employerEmail) {
        if (job.getCompany() == null
                || job.getCompany().getOwner() == null
                || !job.getCompany().getOwner().getEmail().equalsIgnoreCase(employerEmail)) {
            throw new AccessDeniedException("You do not have permission to modify or delete this job");
        }
    }

    private void validateSalaryRange(Double minSalary, Double maxSalary) {
        if (minSalary != null && maxSalary != null && minSalary > maxSalary) {
            throw new IllegalArgumentException("Minimum salary cannot be greater than maximum salary");
        }
    }

    private JobResponse mapToResponse(Job job) {
        JobResponse response = new JobResponse();

        response.setId(job.getId());
        response.setTitle(job.getTitle());
        response.setDescription(job.getDescription());
        response.setLocation(job.getLocation());
        response.setJobType(job.getJobType());
        response.setWorkMode(job.getWorkMode());
        response.setMinSalary(job.getMinSalary());
        response.setMaxSalary(job.getMaxSalary());
        response.setExperienceRequired(job.getExperienceRequired());
        response.setRequiredSkills(job.getRequiredSkills());
        response.setMinCgpa(job.getMinCgpa());
        response.setApplicationDeadline(job.getApplicationDeadline());
        response.setActive(job.isActive());
        response.setCreatedAt(job.getCreatedAt());

        if (job.getCompany() != null) {
            response.setCompanyId(job.getCompany().getId());
            response.setCompanyName(job.getCompany().getName());
            response.setCompanyLogoUrl(job.getCompany().getLogoUrl());
            response.setCompanyVerified(job.getCompany().isVerified());
        }

        return response;
    }
}
