
package com.example.job_application_tracker.service;

import com.example.job_application_tracker.entity.JobApplication;
import com.example.job_application_tracker.entity.User;
import com.example.job_application_tracker.repository.ApplicationRepository;
import com.example.job_application_tracker.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ApplicationService applicationService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setFullName("Test User");
        user.setEmail("test@example.com");
        user.setRole("CANDIDATE");
    }

    @Test
    void testGetAllApplications() {

        List<JobApplication> applications = List.of(
                new JobApplication(),
                new JobApplication()
        );

        when(applicationRepository.findByUser_Id(1L))
                .thenReturn(applications);

        List<JobApplication> result =
                applicationService.getAllApplications(1L);

        assertEquals(2, result.size());

        verify(applicationRepository).findByUser_Id(1L);
    }

    @Test
    void testSaveApplication() {

        JobApplication application = new JobApplication();
        application.setCompanyName("Infosys");
        application.setJobTitle("System Engineer");

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(applicationRepository.save(application))
                .thenReturn(application);

        JobApplication result =
                applicationService.saveApplication(application, 1L);

        assertEquals("Infosys", result.getCompanyName());
        assertEquals("System Engineer", result.getJobTitle());
        assertEquals(user, result.getUser());

        verify(userRepository).findById(1L);
        verify(applicationRepository).save(application);
    }

    @Test
    void testGetApplicationById() {

        JobApplication application = new JobApplication();
        application.setCompanyName("TCS");
        application.setJobTitle("Java Developer");

        when(applicationRepository.findByIdAndUser_Id(1L, 1L))
                .thenReturn(Optional.of(application));

        JobApplication result =
                applicationService.getApplicationById(1L, 1L);

        assertEquals("TCS", result.getCompanyName());
        assertEquals("Java Developer", result.getJobTitle());

        verify(applicationRepository)
                .findByIdAndUser_Id(1L, 1L);
    }

    @Test
    void testDeleteApplication() {

        JobApplication application = new JobApplication();

        when(applicationRepository.findByIdAndUser_Id(1L, 1L))
                .thenReturn(Optional.of(application));

        applicationService.deleteApplication(1L, 1L);

        verify(applicationRepository)
                .findByIdAndUser_Id(1L, 1L);

        verify(applicationRepository).delete(application);
    }

    @Test
    void testGetApplicationByIdNotFound() {

        when(applicationRepository.findByIdAndUser_Id(99L, 1L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> applicationService.getApplicationById(99L, 1L)
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());

        verify(applicationRepository)
                .findByIdAndUser_Id(99L, 1L);
    }
}
