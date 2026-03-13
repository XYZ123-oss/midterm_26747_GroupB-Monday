package com.jonathan.ProjectManagement.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DatabaseInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        try {
            // Drop the old constraint that doesn't include MANAGER
            jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");

            // Fix NULL values in two_factor_enabled column
            jdbcTemplate.execute("UPDATE users SET two_factor_enabled = false WHERE two_factor_enabled IS NULL");

            // Add the new constraint including MANAGER
            jdbcTemplate.execute(
                    "ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'MANAGER', 'USER'))");

            System.out.println("Database constraint 'users_role_check' updated successfully to include MANAGER role.");
        } catch (Exception e) {
            // If it fails, it might be because the constraint has a different name or
            // already exists
            System.err.println("Could not update database constraint: " + e.getMessage());
        }
    }
}
