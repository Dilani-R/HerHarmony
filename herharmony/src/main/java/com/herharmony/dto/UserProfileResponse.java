
package com.herharmony.dto;

import java.time.LocalDateTime;

public class UserProfileResponse {

    private String id;
    private String fullName;
    private String email;
    private LocalDateTime createdAt;

    public UserProfileResponse(
            String id,
            String fullName,
            String email,
            LocalDateTime createdAt) {

        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.createdAt = createdAt;
    }

    public String getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
