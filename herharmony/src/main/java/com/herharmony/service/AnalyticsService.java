
package com.herharmony.service;

import com.herharmony.dto.*;
import com.herharmony.model.CycleEntry;
import com.herharmony.model.MentalWellnessEntry;
import com.herharmony.model.WellnessEntry;

import com.herharmony.repository.CycleEntryRepository;
import com.herharmony.repository.MentalWellnessRepository;
import com.herharmony.repository.WellnessEntryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final WellnessEntryRepository wellnessRepository;
    private final MentalWellnessRepository mentalRepository;
    private final CycleEntryRepository cycleRepository;

    public AnalyticsService(
            WellnessEntryRepository wellnessRepository,
            MentalWellnessRepository mentalRepository,
            CycleEntryRepository cycleRepository) {

        this.wellnessRepository = wellnessRepository;
        this.mentalRepository = mentalRepository;
        this.cycleRepository = cycleRepository;
    }

    public DashboardAnalyticsResponse getDashboard(
            String email, LocalDate from, LocalDate to) {

        validateRange(from, to);

        List<WellnessEntry> physicalEntries =
                wellnessRepository
                        .findByUserEmailOrderByDateDesc(email)
                        .stream()
                        .filter(e -> isWithinRange(e.getDate(), from, to))
                        .toList();

        List<MentalWellnessEntry> mentalEntries =
                mentalRepository
                        .findByUserEmailOrderByDateDesc(email)
                        .stream()
                        .filter(e -> isWithinRange(e.getDate(), from, to))
                        .toList();

        List<CycleEntry> cycleEntries =
                cycleRepository
                        .findByUserEmailOrderByPeriodStartDateDesc(email)
                        .stream()
                        .filter(e -> isWithinRange(
                                e.getPeriodStartDate(), from, to))
                        .toList();

        PhysicalAnalyticsResponse physical =
                buildPhysicalAnalytics(physicalEntries);

        MentalAnalyticsResponse mental =
                buildMentalAnalytics(mentalEntries);

        CycleAnalyticsResponse cycle =
                buildCycleAnalytics(cycleEntries);

        List<String> insights =
                buildInsights(physical, mental, cycle);

        return new DashboardAnalyticsResponse(
                LocalDate.now(),
                physical,
                mental,
                cycle,
                insights
        );
    }

    private void validateRange(LocalDate from, LocalDate to) {
        if (from == null || to == null || from.isAfter(to)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please provide a valid date range."
            );
        }

        if (to.isAfter(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be in the future."
            );
        }
    }

    private boolean isWithinRange(
            LocalDate date, LocalDate from, LocalDate to) {

        return date != null
                && !date.isBefore(from)
                && !date.isAfter(to);
    }

    private BigDecimal average(List<BigDecimal> values) {
        List<BigDecimal> validValues = values.stream()
                .filter(v -> v != null)
                .toList();

        if (validValues.isEmpty()) {
            return BigDecimal.ZERO;
        }

        BigDecimal total = validValues.stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return total.divide(
                BigDecimal.valueOf(validValues.size()),
                2,
                RoundingMode.HALF_UP
        );
    }

    private BigDecimal integerAverage(List<Integer> values) {
        return average(values.stream()
                .filter(v -> v != null)
                .map(BigDecimal::valueOf)
                .toList());
    }

    private PhysicalAnalyticsResponse buildPhysicalAnalytics(
            List<WellnessEntry> entries) {

        return new PhysicalAnalyticsResponse(
                entries.size(),

                integerAverage(entries.stream()
                        .map(WellnessEntry::getSteps).toList()),

                integerAverage(entries.stream()
                        .map(WellnessEntry::getActiveMinutes).toList()),

                integerAverage(entries.stream()
                        .map(WellnessEntry::getWaterMl).toList()),

                average(entries.stream()
                        .map(WellnessEntry::getSleepHours).toList()),

                integerAverage(entries.stream()
                        .map(WellnessEntry::getExerciseMinutes).toList())
        );
    }

    private MentalAnalyticsResponse buildMentalAnalytics(
            List<MentalWellnessEntry> entries) {

        Map<String, Long> distribution = entries.stream()
                .filter(e -> e.getMood() != null)
                .collect(Collectors.groupingBy(
                        MentalWellnessEntry::getMood,
                        TreeMap::new,
                        Collectors.counting()
                ));

        return new MentalAnalyticsResponse(
                entries.size(),

                integerAverage(entries.stream()
                        .map(MentalWellnessEntry::getMoodScore).toList()),

                integerAverage(entries.stream()
                        .map(MentalWellnessEntry::getStressLevel).toList()),

                integerAverage(entries.stream()
                        .map(MentalWellnessEntry::getEnergyLevel).toList()),

                distribution
        );
    }

    private CycleAnalyticsResponse buildCycleAnalytics(
            List<CycleEntry> entries) {

        CycleEntry latest = entries.stream()
                .max(Comparator.comparing(
                        CycleEntry::getPeriodStartDate))
                .orElse(null);

        long completed = entries.stream()
                .filter(e -> e.getPeriodEndDate() != null)
                .count();

        return new CycleAnalyticsResponse(
                entries.size(),
                latest == null ? null : latest.getPeriodStartDate(),
                latest == null ? null : latest.getPeriodEndDate(),
                completed
        );
    }

    private List<String> buildInsights(
            PhysicalAnalyticsResponse physical,
            MentalAnalyticsResponse mental,
            CycleAnalyticsResponse cycle) {

        List<String> insights = new java.util.ArrayList<>();

        if (physical.getTotalRecords() > 0) {
            insights.add(
                    "Your physical wellness records are available for this period."
            );

            if (physical.getAverageWaterMl().compareTo(
                    BigDecimal.valueOf(2000)) < 0) {
                insights.add(
                        "Your recorded average water intake is below 2,000 ml. Consider reviewing your hydration routine."
                );
            }

            if (physical.getAverageSleepHours().compareTo(
                    BigDecimal.valueOf(7)) < 0) {
                insights.add(
                        "Your recorded average sleep is below 7 hours. Consider reviewing your sleep routine."
                );
            }
        }

        if (mental.getTotalRecords() > 0) {
            insights.add(
                    "Your mood and emotional wellness records are available for this period."
            );

            if (mental.getAverageStressLevel().compareTo(
                    BigDecimal.valueOf(7)) >= 0) {
                insights.add(
                        "Your recorded stress levels have averaged 7 or higher. You may wish to make time for a calming activity or reach out for support."
                );
            }

            if (mental.getAverageMoodScore().compareTo(
                    BigDecimal.valueOf(4)) <= 0) {
                insights.add(
                        "Your recorded mood scores have averaged 4 or lower. Consider checking in with someone you trust if you would like support."
                );
            }
        }

        if (cycle.getTotalRecords() > 0) {
            insights.add(
                    "Your cycle tracking history is included in this dashboard."
            );
        }

        if (insights.isEmpty()) {
            insights.add(
                    "Start recording your wellness activities to see your personal trends here."
            );
        }

        return insights;
    }
}
