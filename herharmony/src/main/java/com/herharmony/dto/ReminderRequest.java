
package com.herharmony.dto;

import java.time.LocalTime;
import java.util.List;

public record ReminderRequest(
        String title,
        String message,
        String type,
        LocalTime reminderTime,
        List<String> daysOfWeek,
        Boolean enabled
) {}
