
package com.herharmony.dto;

import java.math.BigDecimal;
import java.util.Map;

public class MentalAnalyticsResponse {

    private long totalRecords;
    private BigDecimal averageMoodScore;
    private BigDecimal averageStressLevel;
    private BigDecimal averageEnergyLevel;
    private Map<String, Long> moodDistribution;

    public MentalAnalyticsResponse(
            long totalRecords,
            BigDecimal averageMoodScore,
            BigDecimal averageStressLevel,
            BigDecimal averageEnergyLevel,
            Map<String, Long> moodDistribution) {

        this.totalRecords = totalRecords;
        this.averageMoodScore = averageMoodScore;
        this.averageStressLevel = averageStressLevel;
        this.averageEnergyLevel = averageEnergyLevel;
        this.moodDistribution = moodDistribution;
    }

    public long getTotalRecords() { return totalRecords; }
    public BigDecimal getAverageMoodScore() { return averageMoodScore; }
    public BigDecimal getAverageStressLevel() { return averageStressLevel; }
    public BigDecimal getAverageEnergyLevel() { return averageEnergyLevel; }
    public Map<String, Long> getMoodDistribution() { return moodDistribution; }
}
