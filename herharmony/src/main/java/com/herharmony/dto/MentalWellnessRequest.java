
package com.herharmony.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public class MentalWellnessRequest {

    @NotNull(message = "Date is required.")
    @PastOrPresent(message = "Date cannot be in the future.")
    private LocalDate date;

    @NotBlank(message = "Mood is required.")
    private String mood;

    @NotNull(message = "Mood score is required.")
    @Min(1) @Max(10)
    private Integer moodScore;

    @NotNull(message = "Stress level is required.")
    @Min(1) @Max(10)
    private Integer stressLevel;

    @NotNull(message = "Energy level is required.")
    @Min(1) @Max(10)
    private Integer energyLevel;

    @Size(max = 10, message = "You can select up to 10 feelings.")
    private List<@Size(max = 30) String> feelings;

    @Size(max = 3000, message = "Journal entry cannot exceed 3000 characters.")
    private String journalEntry;

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public String getMood() { return mood; }
    public void setMood(String mood) { this.mood = mood; }

    public Integer getMoodScore() { return moodScore; }
    public void setMoodScore(Integer moodScore) { this.moodScore = moodScore; }

    public Integer getStressLevel() { return stressLevel; }
    public void setStressLevel(Integer stressLevel) { this.stressLevel = stressLevel; }

    public Integer getEnergyLevel() { return energyLevel; }
    public void setEnergyLevel(Integer energyLevel) { this.energyLevel = energyLevel; }

    public List<String> getFeelings() { return feelings; }
    public void setFeelings(List<String> feelings) { this.feelings = feelings; }

    public String getJournalEntry() { return journalEntry; }
    public void setJournalEntry(String journalEntry) { this.journalEntry = journalEntry; }
}
