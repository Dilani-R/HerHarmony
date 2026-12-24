
package com.herharmony.dto;

public class AuthResponse {

    private String message;
    private String token;
    private String tokenType;
    private String userId;
    private String fullName;
    private String email;
    private long expiresIn;

    public AuthResponse(
            String message,
            String token,
            String userId,
            String fullName,
            String email,
            long expiresIn) {

        this.message = message;
        this.token = token;
        this.tokenType = "Bearer";
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.expiresIn = expiresIn;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public String getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public long getExpiresIn() {
        return expiresIn;
    }
}
