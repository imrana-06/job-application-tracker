
package com.example.job_application_tracker.repository;

import com.example.job_application_tracker.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository
        extends JpaRepository<JobApplication, Long> {

    // User-specific application methods
    List<JobApplication> findByUser_Id(Long userId);

    Optional<JobApplication> findByIdAndUser_Id(Long id, Long userId);

    List<JobApplication> findByUser_IdAndCompanyNameContainingIgnoreCase(
            Long userId, String companyName);

    List<JobApplication> findByUser_IdAndStatusIgnoreCase(
            Long userId, String status);

    long countByUser_Id(Long userId);

    long countByUser_IdAndStatusIgnoreCase(Long userId, String status);
}
