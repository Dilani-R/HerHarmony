
package com.herharmony.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;

import java.time.LocalDate;
import java.util.List;

public class CycleEntryRequest {

    @NotNull(message = "Period start date is required")
    @PastOrPresent(message = "Period start date cannot be in the future")
    private LocalDate periodStartDate;

    @PastOrPresent(message = "Period end date cannot be in the future")
    private LocalDate periodEndDate;

    private String flowLevel;

    private List<String> symptoms;

    private String notes;

    public LocalDate getPeriodStartDate() {
        return periodStartDate;
    }

    public void setPeriodStartDate(LocalDate periodStartDate) {
        this.periodStartDate = periodStartDate;
    }

    public LocalDate getPeriodEndDate() {
        return periodEndDate;
    }

    public void setPeriodEndDate(LocalDate periodEndDate) {
        this.periodEndDate = periodEndDate;
    }

    public String getFlowLevel() {
        return flowLevel;
    }

    public void setFlowLevel(String flowLevel) {
        this.flowLevel = flowLevel;
    }

    public List<String> getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(List<String> symptoms) {
        this.symptoms = symptoms;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
