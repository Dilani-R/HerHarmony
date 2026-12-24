package com.herharmony.dto;

import java.math.BigDecimal;

public record CorrelationResponse(
        String firstMetric,
        String secondMetric,
        BigDecimal coefficient,
        String strength,
        String interpretation,
        int matchedDays
) {}