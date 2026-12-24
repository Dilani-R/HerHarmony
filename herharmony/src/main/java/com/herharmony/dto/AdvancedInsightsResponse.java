package com.herharmony.dto;

import java.time.LocalDate;
import java.util.List;

public record AdvancedInsightsResponse(
        LocalDate from,
        LocalDate to,
        WellnessIndexResponse wellnessIndex,
        List<CorrelationResponse> correlations,
        List<CyclePatternResponse> cyclePatterns,
        List<PersonalizedInsightResponse> observations,
        List<TrendResponse> trends,
        int physicalRecords,
        int mentalRecords,
        int cycleRecords
) {}