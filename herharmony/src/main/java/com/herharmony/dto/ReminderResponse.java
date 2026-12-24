
package com.herharmony.dto;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public record ReminderResponse(
        String id,
        String title,
        String message,
        String type,
        LocalTime reminderTime,
        List<String> daysOfWeek,
        boolean enabled,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
