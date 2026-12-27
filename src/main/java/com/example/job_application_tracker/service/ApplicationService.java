
package com.example.job_application_tracker.service;

import com.example.job_application_tracker.entity.JobApplication;
import com.example.job_application_tracker.entity.User;
import com.example.job_application_tracker.repository.ApplicationRepository;
import com.example.job_application_tracker.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            UserRepository userRepository) {

        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "User not found"));
    }

    public List<JobApplication> getAllApplications(Long userId) {
        return applicationRepository.findByUser_Id(userId);
    }

    public JobApplication saveApplication(
            JobApplication application, Long userId) {

        application.setId(null);
        application.setUser(getUser(userId));

        return applicationRepository.save(application);
    }

    public JobApplication getApplicationById(
            Long id, Long userId) {

        return applicationRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "Application not found"));
    }

    public JobApplication updateApplication(
            Long id,
            JobApplication updatedApplication,
            Long userId) {

        JobApplication existingApplication =
                getApplicationById(id, userId);

        existingApplication.setCompanyName(
                updatedApplication.getCompanyName());

        existingApplication.setJobTitle(
                updatedApplication.getJobTitle());

        existingApplication.setLocation(
                updatedApplication.getLocation());

        existingApplication.setJobUrl(
                updatedApplication.getJobUrl());

        existingApplication.setApplicationDate(
                updatedApplication.getApplicationDate());

        existingApplication.setStatus(
                updatedApplication.getStatus());

        existingApplication.setNotes(
                updatedApplication.getNotes());

        return applicationRepository.save(existingApplication);
    }

    public void deleteApplication(Long id, Long userId) {
        JobApplication application =
                getApplicationById(id, userId);

        applicationRepository.delete(application);
    }

    public List<JobApplication> searchByCompanyName(
            String companyName, Long userId) {

        return applicationRepository
                .findByUser_IdAndCompanyNameContainingIgnoreCase(
                        userId, companyName);
    }

    public List<JobApplication> filterByStatus(
            String status, Long userId) {

        return applicationRepository
                .findByUser_IdAndStatusIgnoreCase(userId, status);
    }

    public Map<String, Long> getApplicationStats(Long userId) {

        Map<String, Long> stats = new HashMap<>();

        stats.put("total",
                applicationRepository.countByUser_Id(userId));

        stats.put("applied",
                applicationRepository
                        .countByUser_IdAndStatusIgnoreCase(
                                userId, "APPLIED"));

        stats.put("interview",
                applicationRepository
                        .countByUser_IdAndStatusIgnoreCase(
                                userId, "INTERVIEW"));

        stats.put("offered",
                applicationRepository
                        .countByUser_IdAndStatusIgnoreCase(
                                userId, "OFFERED"));

        stats.put("rejected",
                applicationRepository
                        .countByUser_IdAndStatusIgnoreCase(
                                userId, "REJECTED"));

        return stats;
    }
}
