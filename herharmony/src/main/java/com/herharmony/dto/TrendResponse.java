package com.herharmony.dto;

import java.math.BigDecimal;

public record TrendResponse(
        String metric,
        BigDecimal previousAverage,
        BigDecimal currentAverage,
        BigDecimal changePercentage,
        String direction,
        int recordsUsed
) {}