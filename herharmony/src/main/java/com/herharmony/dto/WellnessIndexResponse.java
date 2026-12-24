package com.herharmony.dto;

import java.util.Map;

public record WellnessIndexResponse(
        Integer score,
        String level,
        Map<String, Integer> componentScores,
        int recordsUsed,
        String explanation
) {}