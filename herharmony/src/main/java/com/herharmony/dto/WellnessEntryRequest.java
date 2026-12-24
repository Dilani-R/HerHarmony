
package com.herharmony.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class WellnessEntryRequest {

    @NotNull(message = "Date is required.")
    @PastOrPresent(message = "Date cannot be in the future.")
    private LocalDate date;

    @Min(value = 0, message = "Steps cannot be negative.")
    private Integer steps;

    @Min(value = 0, message = "Active minutes cannot be negative.")
    private Integer activeMinutes;

    @Min(value = 0, message = "Water intake cannot be negative.")
    private Integer waterMl;

    @DecimalMin(value = "0.0", message = "Sleep hours cannot be negative.")
    @DecimalMax(value = "24.0", message = "Sleep hours cannot exceed 24.")
    private BigDecimal sleepHours;

    @Size(max = 80, message = "Exercise type is too long.")
    private String exerciseType;

    @Min(value = 0, message = "Exercise minutes cannot be negative.")
    private Integer exerciseMinutes;

    @Size(max = 500, message = "Notes cannot exceed 500 characters.")
    private String notes;

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public Integer getSteps() { return steps; }
    public void setSteps(Integer steps) { this.steps = steps; }

    public Integer getActiveMinutes() { return activeMinutes; }
    public void setActiveMinutes(Integer activeMinutes) { this.activeMinutes = activeMinutes; }

    public Integer getWaterMl() { return waterMl; }
    public void setWaterMl(Integer waterMl) { this.waterMl = waterMl; }

    public BigDecimal getSleepHours() { return sleepHours; }
    public void setSleepHours(BigDecimal sleepHours) { this.sleepHours = sleepHours; }

    public String getExerciseType() { return exerciseType; }
    public void setExerciseType(String exerciseType) { this.exerciseType = exerciseType; }

    public Integer getExerciseMinutes() { return exerciseMinutes; }
    public void setExerciseMinutes(Integer exerciseMinutes) { this.exerciseMinutes = exerciseMinutes; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
