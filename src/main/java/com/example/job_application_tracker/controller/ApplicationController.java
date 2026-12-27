
package com.example.job_application_tracker.controller;

import com.example.job_application_tracker.entity.JobApplication;
import com.example.job_application_tracker.entity.User;
import com.example.job_application_tracker.repository.UserRepository;
import com.example.job_application_tracker.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final UserRepository userRepository;

    public ApplicationController(
            ApplicationService applicationService,
            UserRepository userRepository) {

        this.applicationService = applicationService;
        this.userRepository = userRepository;
    }

    private Long getCurrentUserId(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return user.getId();
    }

    @GetMapping
    public List<JobApplication> getAllApplications(
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return applicationService.getAllApplications(userId);
    }

    @PostMapping
    public JobApplication saveApplication(
            @Valid @RequestBody JobApplication application,
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return applicationService.saveApplication(application, userId);
    }

    @GetMapping("/{id}")
    public JobApplication getApplicationById(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return applicationService.getApplicationById(id, userId);
    }

    @PutMapping("/{id}")
    public JobApplication updateApplication(
            @PathVariable Long id,
            @Valid @RequestBody JobApplication application,
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return applicationService.updateApplication(
                id, application, userId);
    }

    @DeleteMapping("/{id}")
    public String deleteApplication(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        applicationService.deleteApplication(id, userId);

        return "Application deleted successfully";
    }

    @GetMapping("/search")
    public List<JobApplication> searchApplications(
            @RequestParam String companyName,
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return applicationService.searchByCompanyName(
                companyName, userId);
    }

    @GetMapping("/filter")
    public List<JobApplication> filterApplications(
            @RequestParam String status,
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return applicationService.filterByStatus(status, userId);
    }

    @GetMapping("/stats")
    public Map<String, Long> getApplicationStats(
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        return applicationService.getApplicationStats(userId);
    }
}
