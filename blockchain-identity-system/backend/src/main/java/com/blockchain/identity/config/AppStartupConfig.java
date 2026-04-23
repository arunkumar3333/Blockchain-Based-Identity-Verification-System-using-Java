package com.blockchain.identity.config;

import com.blockchain.identity.model.User;
import com.blockchain.identity.repository.UserRepository;
import com.blockchain.identity.service.BlockchainService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Runs after Spring context is fully ready.
 * 1. Seeds Admin and Authority users using the real PasswordEncoder.
 * 2. Creates the blockchain genesis block if not present.
 */
@Component
@Slf4j
public class AppStartupConfig implements ApplicationRunner {

    @Autowired
    private BlockchainService blockchainService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        log.info("=== Blockchain Identity System Starting ===");
        seedDefaultUsers();
        blockchainService.initializeBlockchain();
        log.info("=== System Ready ===");
    }

    private void seedDefaultUsers() {
        seedUser("System Administrator",  "admin@blockchainid.com",     "Admin@1234", User.Role.ADMIN);
        seedUser("Verification Authority","authority@blockchainid.com",  "Admin@1234", User.Role.AUTHORITY);
    }

    private void seedUser(String fullName, String email, String rawPassword, User.Role role) {
        if (userRepository.existsByEmail(email)) {
            log.info("Already exists, skipping: {}", email);
            return;
        }
        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setStatus(User.RegistrationStatus.VERIFIED);
        user.setCreatedAt(LocalDateTime.now());
        userRepository.save(user);
        log.info("Seeded: {} [{}]", email, role);
    }
}
