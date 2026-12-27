
package com.example.job_application_tracker.controller;

import com.example.job_application_tracker.entity.Resume;
import com.example.job_application_tracker.service.ResumeService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

@RestController
@RequestMapping("/api/resume")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    // Upload or replace resume
    @PostMapping
    public ResponseEntity<?> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        try {
            Resume resume = resumeService.uploadResume(
                    authentication.getName(), file);

            return ResponseEntity.ok(Map.of(
                    "message", "Resume uploaded successfully.",
                    "fileName", resume.getOriginalFileName(),
                    "uploadedAt", resume.getUploadedAt().toString()
            ));

        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", exception.getMessage()));
        } catch (IOException exception) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Unable to save resume."));
        }
    }

    // Get resume information
    @GetMapping("/details")
    public ResponseEntity<?> getResumeDetails(
            Authentication authentication) {

        return resumeService.getResume(authentication.getName())
                .map(resume -> ResponseEntity.ok(Map.of(
                        "fileName", resume.getOriginalFileName(),
                        "uploadedAt", resume.getUploadedAt().toString()
                )))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    // View or download resume
    @GetMapping("/file")
    public ResponseEntity<Resource> getResumeFile(
            Authentication authentication) {

        try {
            Resume resume = resumeService.getResume(authentication.getName())
                    .orElseThrow(() ->
                            new IllegalArgumentException("No resume found."));

            Path filePath = resumeService.getResumePath(resume);

            if (!Files.exists(filePath)) {
                return ResponseEntity.notFound().build();
            }

            Resource resource = new FileSystemResource(filePath);

            ContentDisposition disposition =
                    "application/pdf".equals(resume.getContentType())
                            ? ContentDisposition.inline()
                            .filename(resume.getOriginalFileName())
                            .build()
                            : ContentDisposition.attachment()
                            .filename(resume.getOriginalFileName())
                            .build();

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(resume.getContentType()))
                    .contentLength(Files.size(filePath))
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            disposition.toString())
                    .header("X-Content-Type-Options", "nosniff")
                    .header(HttpHeaders.CACHE_CONTROL, "no-store")
                    .body(resource);

        } catch (IllegalArgumentException exception) {
            return ResponseEntity.notFound().build();
        } catch (IOException exception) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
