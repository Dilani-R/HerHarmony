
package com.herharmony.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class MentalWellnessResponse {

    private String id;
    private LocalDate date;
    private String mood;
    private Integer moodScore;
    private Integer stressLevel;
    private Integer energyLevel;
    private List<String> feelings;
    private String journalEntry;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public MentalWellnessResponse(
            String id, LocalDate date, String mood,
            Integer moodScore, Integer stressLevel,
            Integer energyLevel, List<String> feelings,
            String journalEntry, LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.date = date;
        this.mood = mood;
        this.moodScore = moodScore;
        this.stressLevel = stressLevel;
        this.energyLevel = energyLevel;
        this.feelings = feelings;
        this.journalEntry = journalEntry;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public String getId() { return id; }
    public LocalDate getDate() { return date; }
    public String getMood() { return mood; }
    public Integer getMoodScore() { return moodScore; }
    public Integer getStressLevel() { return stressLevel; }
    public Integer getEnergyLevel() { return energyLevel; }
    public List<String> getFeelings() { return feelings; }
    public String getJournalEntry() { return journalEntry; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
