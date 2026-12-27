
package com.example.job_application_tracker.service;

import com.example.job_application_tracker.entity.Resume;
import com.example.job_application_tracker.entity.User;
import com.example.job_application_tracker.repository.ResumeRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Optional;
import java.util.UUID;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final AuthService authService;
    private final Path uploadDirectory;

    public ResumeService(
            ResumeRepository resumeRepository,
            AuthService authService,
            @Value("${app.resume.upload-dir:uploads/resumes}") String uploadDir) {

        this.resumeRepository = resumeRepository;
        this.authService = authService;
        this.uploadDirectory = Path.of(uploadDir)
                .toAbsolutePath()
                .normalize();
    }

    public Resume uploadResume(String email, MultipartFile file)
            throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a resume.");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Resume size must not exceed 5 MB.");
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null || originalFileName.isBlank()) {
            throw new IllegalArgumentException("Invalid file name.");
        }

        originalFileName = Path.of(originalFileName)
                .getFileName()
                .toString();

        String extension = originalFileName.substring(
                originalFileName.lastIndexOf('.') + 1
        ).toLowerCase();

        if (!extension.equals("pdf")
                && !extension.equals("doc")
                && !extension.equals("docx")) {
            throw new IllegalArgumentException(
                    "Only PDF, DOC and DOCX files are allowed.");
        }

        validateFileContent(file, extension);

        User user = authService.getUserByEmail(email);

        Files.createDirectories(uploadDirectory);

        String storedFileName = UUID.randomUUID() + "." + extension;

        Path targetPath = uploadDirectory.resolve(storedFileName)
                .normalize();

        if (!targetPath.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path.");
        }

        try (var inputStream = file.getInputStream()) {
            Files.copy(
                    inputStream,
                    targetPath,
                    StandardCopyOption.REPLACE_EXISTING
            );
        }

        try {
            Optional<Resume> existingResume =
                    resumeRepository.findByUserId(user.getId());

            Resume resume = existingResume.orElseGet(Resume::new);

            String oldFileName = resume.getStoredFileName();

            resume.setOriginalFileName(originalFileName);
            resume.setStoredFileName(storedFileName);
            resume.setContentType(getContentType(extension));
            resume.setUser(user);

            Resume savedResume = resumeRepository.save(resume);

            if (oldFileName != null) {
                try {
                    Files.deleteIfExists(
                            uploadDirectory.resolve(oldFileName).normalize()
                    );
                } catch (IOException exception) {
                    // Keep the newly uploaded resume even if old-file cleanup fails.
                }
            }

            return savedResume;

        } catch (RuntimeException exception) {
            Files.deleteIfExists(targetPath);
            throw exception;
        }
    }

    private void validateFileContent(
            MultipartFile file, String extension) throws IOException {

        byte[] signature;

        try (var inputStream = file.getInputStream()) {
            signature = inputStream.readNBytes(8);
        }

        boolean valid = switch (extension) {
            case "pdf" ->
                    signature.length >= 5
                            && new String(signature, 0, 5)
                            .equals("%PDF-");

            case "doc" ->
                    signature.length >= 8
                            && (signature[0] & 0xFF) == 0xD0
                            && (signature[1] & 0xFF) == 0xCF
                            && (signature[2] & 0xFF) == 0x11
                            && (signature[3] & 0xFF) == 0xE0;

            case "docx" ->
                    signature.length >= 4
                            && signature[0] == 'P'
                            && signature[1] == 'K'
                            && signature[2] == 3
                            && signature[3] == 4;

            default -> false;
        };

        if (!valid) {
            throw new IllegalArgumentException(
                    "The selected file does not match its file extension.");
        }
    }

    private String getContentType(String extension) {

        return switch (extension) {
            case "pdf" -> "application/pdf";
            case "doc" -> "application/msword";
            case "docx" ->
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            default -> "application/octet-stream";
        };
    }

    public Optional<Resume> getResume(String email) {

        User user = authService.getUserByEmail(email);

        return resumeRepository.findByUserId(user.getId());
    }

    public Path getResumePath(Resume resume) {

        Path filePath = uploadDirectory
                .resolve(resume.getStoredFileName())
                .normalize();

        if (!filePath.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path.");
        }

        return filePath;
    }
}
