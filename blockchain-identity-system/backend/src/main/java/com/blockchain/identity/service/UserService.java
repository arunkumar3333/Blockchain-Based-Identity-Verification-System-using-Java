package com.blockchain.identity.service;

import com.blockchain.identity.model.User;
import com.blockchain.identity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Service for user registration, management, and Spring Security integration.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    /**
     * Registers a new user in the system.
     */
    @Transactional
    public User registerUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already registered: " + user.getEmail());
        }
        if (user.getDocumentId() != null && userRepository.existsByDocumentId(user.getDocumentId())) {
            throw new RuntimeException("Document ID already registered: " + user.getDocumentId());
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setStatus(User.RegistrationStatus.PENDING);
        user.setRole(User.Role.USER);

        User saved = userRepository.save(user);
        auditService.log("REGISTER", user.getEmail(), String.valueOf(saved.getId()),
                null, "SUCCESS", "User registered successfully", null);

        log.info("New user registered: {}", user.getEmail());
        return saved;
    }

    /**
     * Approves a user registration (admin action).
     */
    @Transactional
    public User approveUser(Long userId, String approvedBy) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(User.RegistrationStatus.VERIFIED);
        User saved = userRepository.save(user);

        auditService.log("APPROVE_USER", approvedBy, String.valueOf(userId),
                null, "SUCCESS", "User approved", null);
        return saved;
    }

    /**
     * Rejects a user registration (admin action).
     */
    @Transactional
    public User rejectUser(Long userId, String rejectedBy, String reason) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(User.RegistrationStatus.REJECTED);
        User saved = userRepository.save(user);

        auditService.log("REJECT_USER", rejectedBy, String.valueOf(userId),
                null, "SUCCESS", "User rejected: " + reason, null);
        return saved;
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getPendingUsers() {
        return userRepository.findAll().stream()
                .filter(u -> u.getStatus() == User.RegistrationStatus.PENDING)
                .toList();
    }

    /**
     * Spring Security UserDetailsService implementation.
     */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
    }
}
