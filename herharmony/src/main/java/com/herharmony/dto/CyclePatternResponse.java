package com.herharmony.dto;

import java.math.BigDecimal;

public record CyclePatternResponse(
        String cycleDayGroup,
        int matchedDays,
        BigDecimal averageMoodScore,
        BigDecimal averageEnergyLevel,
        BigDecimal averageStressLevel,
        BigDecimal averageSleepHours
) {}