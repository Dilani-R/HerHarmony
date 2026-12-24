
package com.herharmony.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Document(collection = "wellness_reminders")
public class WellnessReminder {

    @Id
    private String id;

    private String userEmail;
    private String title;
    private String message;
    private String type;
    private LocalTime reminderTime;
    private List<String> daysOfWeek;
    private boolean enabled;
    private LocalDate lastTriggeredDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public WellnessReminder() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) {
        this.message = message;
    }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public LocalTime getReminderTime() { return reminderTime; }
    public void setReminderTime(LocalTime reminderTime) {
        this.reminderTime = reminderTime;
    }

    public List<String> getDaysOfWeek() { return daysOfWeek; }
    public void setDaysOfWeek(List<String> daysOfWeek) {
        this.daysOfWeek = daysOfWeek;
    }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public LocalDate getLastTriggeredDate() {
        return lastTriggeredDate;
    }
    public void setLastTriggeredDate(LocalDate lastTriggeredDate) {
        this.lastTriggeredDate = lastTriggeredDate;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
