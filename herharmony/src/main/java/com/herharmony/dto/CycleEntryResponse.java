
package com.herharmony.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class CycleEntryResponse {

    private String id;
    private LocalDate periodStartDate;
    private LocalDate periodEndDate;
    private String flowLevel;
    private List<String> symptoms;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public CycleEntryResponse(
            String id,
            LocalDate periodStartDate,
            LocalDate periodEndDate,
            String flowLevel,
            List<String> symptoms,
            String notes,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.periodStartDate = periodStartDate;
        this.periodEndDate = periodEndDate;
        this.flowLevel = flowLevel;
        this.symptoms = symptoms;
        this.notes = notes;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public String getId() { return id; }
    public LocalDate getPeriodStartDate() { return periodStartDate; }
    public LocalDate getPeriodEndDate() { return periodEndDate; }
    public String getFlowLevel() { return flowLevel; }
    public List<String> getSymptoms() { return symptoms; }
    public String getNotes() { return notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
