
package com.herharmony.dto;

import java.time.LocalDate;

public class CycleAnalyticsResponse {

    private long totalRecords;
    private LocalDate latestPeriodStartDate;
    private LocalDate latestPeriodEndDate;
    private long completedPeriods;

    public CycleAnalyticsResponse(
            long totalRecords,
            LocalDate latestPeriodStartDate,
            LocalDate latestPeriodEndDate,
            long completedPeriods) {

        this.totalRecords = totalRecords;
        this.latestPeriodStartDate = latestPeriodStartDate;
        this.latestPeriodEndDate = latestPeriodEndDate;
        this.completedPeriods = completedPeriods;
    }

    public long getTotalRecords() { return totalRecords; }
    public LocalDate getLatestPeriodStartDate() { return latestPeriodStartDate; }
    public LocalDate getLatestPeriodEndDate() { return latestPeriodEndDate; }
    public long getCompletedPeriods() { return completedPeriods; }
}
