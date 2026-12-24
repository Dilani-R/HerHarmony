
package com.herharmony.dto;

import java.time.LocalDate;
import java.util.List;

public class DashboardAnalyticsResponse {

    private LocalDate generatedAt;
    private PhysicalAnalyticsResponse physical;
    private MentalAnalyticsResponse mental;
    private CycleAnalyticsResponse cycle;
    private List<String> insights;

    public DashboardAnalyticsResponse(
            LocalDate generatedAt,
            PhysicalAnalyticsResponse physical,
            MentalAnalyticsResponse mental,
            CycleAnalyticsResponse cycle,
            List<String> insights) {

        this.generatedAt = generatedAt;
        this.physical = physical;
        this.mental = mental;
        this.cycle = cycle;
        this.insights = insights;
    }

    public LocalDate getGeneratedAt() { return generatedAt; }
    public PhysicalAnalyticsResponse getPhysical() { return physical; }
    public MentalAnalyticsResponse getMental() { return mental; }
    public CycleAnalyticsResponse getCycle() { return cycle; }
    public List<String> getInsights() { return insights; }
}
