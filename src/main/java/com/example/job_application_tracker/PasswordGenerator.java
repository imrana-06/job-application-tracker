
package com.example.job_application_tracker;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {

    public static void main(String[] args) {

        if (args.length == 0 || args[0].isBlank()) {
            System.out.println("Please provide a password as an argument.");
            return;
        }

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String hashedPassword = encoder.encode(args[0]);

        System.out.println("BCrypt Password Hash:");
        System.out.println(hashedPassword);
    }
}
