
package com.herharmony.service;

import com.herharmony.dto.AuthResponse;
import com.herharmony.dto.ChangePasswordRequest;
import com.herharmony.dto.LoginRequest;
import com.herharmony.dto.RegisterRequest;
import com.herharmony.dto.UpdateProfileRequest;
import com.herharmony.dto.UserProfileResponse;

import com.herharmony.model.User;
import com.herharmony.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public User registerUser(RegisterRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists.");
        }

        String hashedPassword =
                passwordEncoder.encode(request.getPassword());

        User user = new User(
                request.getFullName().trim(),
                email,
                hashedPassword
        );

        return userRepository.save(user);
    }

    public AuthResponse loginUser(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password."));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password.");
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponse(
                "Login successful!",
                token,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                86400000L
        );
    }

    public UserProfileResponse getProfile(String email) {

        User user = findUser(email);
        return toProfileResponse(user);
    }

    public UserProfileResponse updateProfile(
            String email,
            UpdateProfileRequest request) {

        User user = findUser(email);

        user.setFullName(request.getFullName().trim());

        User updatedUser = userRepository.save(user);

        return toProfileResponse(updatedUser);
    }

    public void changePassword(
            String email,
            ChangePasswordRequest request) {

        User user = findUser(email);

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect."
            );
        }

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New password must be different from current password."
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);
    }

    private User findUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User account not found."
                ));
    }

    private UserProfileResponse toProfileResponse(User user) {

        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getCreatedAt()
        );
    }
}
