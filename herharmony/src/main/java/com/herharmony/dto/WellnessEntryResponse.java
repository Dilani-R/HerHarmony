
package com.herharmony.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class WellnessEntryResponse {

    private String id;
    private LocalDate date;
    private Integer steps;
    private Integer activeMinutes;
    private Integer waterMl;
    private BigDecimal sleepHours;
    private String exerciseType;
    private Integer exerciseMinutes;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public WellnessEntryResponse(
            String id, LocalDate date, Integer steps,
            Integer activeMinutes, Integer waterMl,
            BigDecimal sleepHours, String exerciseType,
            Integer exerciseMinutes, String notes,
            LocalDateTime createdAt, LocalDateTime updatedAt) {

        this.id = id;
        this.date = date;
        this.steps = steps;
        this.activeMinutes = activeMinutes;
        this.waterMl = waterMl;
        this.sleepHours = sleepHours;
        this.exerciseType = exerciseType;
        this.exerciseMinutes = exerciseMinutes;
        this.notes = notes;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public String getId() { return id; }
    public LocalDate getDate() { return date; }
    public Integer getSteps() { return steps; }
    public Integer getActiveMinutes() { return activeMinutes; }
    public Integer getWaterMl() { return waterMl; }
    public BigDecimal getSleepHours() { return sleepHours; }
    public String getExerciseType() { return exerciseType; }
    public Integer getExerciseMinutes() { return exerciseMinutes; }
    public String getNotes() { return notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
