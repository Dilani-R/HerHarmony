
package com.herharmony.dto;

import java.math.BigDecimal;

public class PhysicalAnalyticsResponse {

    private long totalRecords;
    private BigDecimal averageSteps;
    private BigDecimal averageActiveMinutes;
    private BigDecimal averageWaterMl;
    private BigDecimal averageSleepHours;
    private BigDecimal averageExerciseMinutes;

    public PhysicalAnalyticsResponse(
            long totalRecords,
            BigDecimal averageSteps,
            BigDecimal averageActiveMinutes,
            BigDecimal averageWaterMl,
            BigDecimal averageSleepHours,
            BigDecimal averageExerciseMinutes) {

        this.totalRecords = totalRecords;
        this.averageSteps = averageSteps;
        this.averageActiveMinutes = averageActiveMinutes;
        this.averageWaterMl = averageWaterMl;
        this.averageSleepHours = averageSleepHours;
        this.averageExerciseMinutes = averageExerciseMinutes;
    }

    public long getTotalRecords() { return totalRecords; }
    public BigDecimal getAverageSteps() { return averageSteps; }
    public BigDecimal getAverageActiveMinutes() { return averageActiveMinutes; }
    public BigDecimal getAverageWaterMl() { return averageWaterMl; }
    public BigDecimal getAverageSleepHours() { return averageSleepHours; }
    public BigDecimal getAverageExerciseMinutes() { return averageExerciseMinutes; }
}
