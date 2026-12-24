
package com.herharmony.controller;

import com.herharmony.dto.DashboardAnalyticsResponse;
import com.herharmony.dto.AdvancedInsightsResponse;

import com.herharmony.service.AnalyticsService;
import com.herharmony.service.AdvancedInsightsService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final AdvancedInsightsService advancedInsightsService;

    public AnalyticsController(
            AnalyticsService analyticsService,
            AdvancedInsightsService advancedInsightsService) {

        this.analyticsService = analyticsService;
        this.advancedInsightsService = advancedInsightsService;
    }

    // Dashboard for the most recent 30 days
    @GetMapping("/dashboard")
    public ResponseEntity<DashboardAnalyticsResponse> getDashboard(
            Authentication authentication) {

        LocalDate to = LocalDate.now();
        LocalDate from = to.minusDays(29);

        return ResponseEntity.ok(
                analyticsService.getDashboard(
                        authentication.getName(), from, to)
        );
    }

    // Dashboard for a selected date range
    @GetMapping("/dashboard/range")
    public ResponseEntity<DashboardAnalyticsResponse> getDashboardByRange(
            Authentication authentication,

            @RequestParam("from")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @RequestParam("to")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to) {

        return ResponseEntity.ok(
                analyticsService.getDashboard(
                        authentication.getName(), from, to)
        );
    }

    // Advanced wellness insights
    @GetMapping("/advanced")
    public ResponseEntity<AdvancedInsightsResponse> getAdvancedInsights(
            Authentication authentication,

            @RequestParam("from")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @RequestParam("to")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to) {

        return ResponseEntity.ok(
                advancedInsightsService.getAdvancedInsights(
                        authentication.getName(),
                        from,
                        to
                )
        );
    }
}
