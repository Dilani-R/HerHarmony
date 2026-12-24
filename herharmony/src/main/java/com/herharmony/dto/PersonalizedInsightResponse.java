package com.herharmony.dto;

public record PersonalizedInsightResponse(
        String category,
        String title,
        String message,
        String evidence,
        String priority
) {}