package com.evan.careerflow.repo;


import com.evan.careerflow.models.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


public interface ResumeRepo extends JpaRepository<Resume, Integer> {

    Optional<Resume> findTopByUserIdOrderByUploadedAtDesc(Integer userId);
}