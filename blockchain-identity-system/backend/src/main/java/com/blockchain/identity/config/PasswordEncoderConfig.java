package com.blockchain.identity.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Isolated config for PasswordEncoder so it can be injected into UserService
 * without creating a circular dependency through SecurityConfig.
 *
 * Cycle that existed:
 *   SecurityConfig → UserService → PasswordEncoder → SecurityConfig  ✗
 *
 * After this fix:
 *   PasswordEncoderConfig → (no deps)
 *   UserService           → PasswordEncoderConfig  ✓
 *   SecurityConfig        → UserService            ✓
 */
@Configuration
public class PasswordEncoderConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
