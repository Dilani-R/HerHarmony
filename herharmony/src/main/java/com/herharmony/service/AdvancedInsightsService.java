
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
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdvancedInsightsService {

    private static final int MIN_CORRELATION_DAYS = 5;

    private final WellnessEntryRepository wellnessRepository;
    private final MentalWellnessRepository mentalRepository;
    private final CycleEntryRepository cycleRepository;

    public AdvancedInsightsService(
            WellnessEntryRepository wellnessRepository,
            MentalWellnessRepository mentalRepository,
            CycleEntryRepository cycleRepository) {

        this.wellnessRepository = wellnessRepository;
        this.mentalRepository = mentalRepository;
        this.cycleRepository = cycleRepository;
    }

    public AdvancedInsightsResponse getAdvancedInsights(
            String email, LocalDate from, LocalDate to) {

        validateRange(from, to);

        long rangeDays = ChronoUnit.DAYS.between(from, to) + 1;
        LocalDate previousFrom = from.minusDays(rangeDays);
        LocalDate previousTo = from.minusDays(1);

        List<WellnessEntry> physicalEntries =
                wellnessRepository
                        .findByUserEmailOrderByDateDesc(email)
                        .stream()
                        .filter(e -> within(e.getDate(), previousFrom, to))
                        .toList();

        List<MentalWellnessEntry> mentalEntries =
                mentalRepository
                        .findByUserEmailOrderByDateDesc(email)
                        .stream()
                        .filter(e -> within(e.getDate(), previousFrom, to))
                        .toList();

        List<CycleEntry> cycleEntries =
                cycleRepository
                        .findByUserEmailOrderByPeriodStartDateDesc(email)
                        .stream()
                        .filter(e -> e.getPeriodStartDate() != null
                                && !e.getPeriodStartDate().isAfter(to)
                                && (e.getPeriodEndDate() == null
                                || !e.getPeriodEndDate().isBefore(previousFrom)))
                        .toList();

        List<WellnessEntry> currentPhysical =
                physicalEntries.stream()
                        .filter(e -> within(e.getDate(), from, to))
                        .toList();

        List<MentalWellnessEntry> currentMental =
                mentalEntries.stream()
                        .filter(e -> within(e.getDate(), from, to))
                        .toList();

        List<CycleEntry> currentCycles =
                cycleEntries.stream()
                        .filter(e -> within(e.getPeriodStartDate(), from, to))
                        .toList();

        WellnessIndexResponse index =
                calculateWellnessIndex(currentPhysical, currentMental);

        List<CorrelationResponse> correlations =
                calculateCorrelations(currentPhysical, currentMental);

        List<CyclePatternResponse> cyclePatterns =
                calculateCyclePatterns(
                        currentPhysical, currentMental, cycleEntries);

        List<TrendResponse> trends =
                calculateTrends(
                        physicalEntries,
                        mentalEntries,
                        from,
                        to,
                        previousFrom,
                        previousTo);

        List<PersonalizedInsightResponse> observations =
                generateObservations(
                        currentPhysical,
                        currentMental,
                        correlations,
                        trends,
                        index);

        return new AdvancedInsightsResponse(
                from,
                to,
                index,
                correlations,
                cyclePatterns,
                observations,
                trends,
                currentPhysical.size(),
                currentMental.size(),
                currentCycles.size()
        );
    }

    // ----------------------------------------------------
    // DATE VALIDATION
    // ----------------------------------------------------

    private void validateRange(LocalDate from, LocalDate to) {

        if (from == null || to == null || from.isAfter(to)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please provide a valid date range.");
        }

        if (to.isAfter(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be in the future.");
        }

        if (ChronoUnit.DAYS.between(from, to) > 365) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a date range of one year or less.");
        }
    }

    private boolean within(
            LocalDate date, LocalDate from, LocalDate to) {

        return date != null
                && !date.isBefore(from)
                && !date.isAfter(to);
    }

    // ----------------------------------------------------
    // HOLISTIC WELLNESS INDEX
    // ----------------------------------------------------

    private WellnessIndexResponse calculateWellnessIndex(
            List<WellnessEntry> physical,
            List<MentalWellnessEntry> mental) {

        Map<String, Integer> components = new LinkedHashMap<>();

        addComponent(
                components, "steps",
                averageIntegers(physical, WellnessEntry::getSteps),
                8000);

        addComponent(
                components, "activity",
                averageIntegers(physical, WellnessEntry::getActiveMinutes),
                30);

        addComponent(
                components, "hydration",
                averageIntegers(physical, WellnessEntry::getWaterMl),
                2000);

        addComponent(
                components, "sleep",
                averageDecimals(physical, WellnessEntry::getSleepHours),
                8);

        addComponent(
                components, "mood",
                averageMentalIntegers(mental, MentalWellnessEntry::getMoodScore),
                10);

        addComponent(
                components, "energy",
                averageMentalIntegers(mental, MentalWellnessEntry::getEnergyLevel),
                10);

        averageMentalIntegers(mental, MentalWellnessEntry::getStressLevel)
                .ifPresent(value ->
                        components.put(
                                "stress",
                                score(11 - value, 10)));

        if (components.isEmpty()) {
            return new WellnessIndexResponse(
                    null,
                    "INSUFFICIENT_DATA",
                    components,
                    0,
                    "Record physical or mental wellness activities to calculate your wellness index."
            );
        }

        int total = components.values().stream()
                .mapToInt(Integer::intValue)
                .sum();

        int overall = Math.round(
                (float) total / components.size());

        String level;

        if (overall >= 80) {
            level = "HIGH";
        } else if (overall >= 60) {
            level = "MODERATE";
        } else {
            level = "DEVELOPING";
        }

        int recordsUsed = physical.size() + mental.size();

        return new WellnessIndexResponse(
                overall,
                level,
                components,
                recordsUsed,
                "This is an indicative tracking score based on available records and illustrative benchmarks. It is not a medical or diagnostic score."
        );
    }

    
private void addComponent(
        Map<String, Integer> components,
        String name,
        Optional<? extends Number> average,
        int benchmark) {

    average.ifPresent(value ->
            components.put(
                    name,
                    score(value.doubleValue(), benchmark)));
}


    private int score(double value, double benchmark) {

        if (benchmark <= 0) {
            return 0;
        }

        return (int) Math.round(
                Math.max(0, Math.min(100,
                        value / benchmark * 100)));
    }

    // ----------------------------------------------------
    // CROSS-WELLNESS CORRELATIONS
    // ----------------------------------------------------

    private List<CorrelationResponse> calculateCorrelations(
            List<WellnessEntry> physical,
            List<MentalWellnessEntry> mental) {

        Map<LocalDate, BigDecimal> sleep =
                dailyPhysical(physical, WellnessEntry::getSleepHours);

        Map<LocalDate, BigDecimal> activity =
                dailyPhysical(physical, e ->
                        e.getActiveMinutes() == null
                                ? null
                                : BigDecimal.valueOf(e.getActiveMinutes()));

        Map<LocalDate, BigDecimal> mood =
                dailyMental(mental, MentalWellnessEntry::getMoodScore);

        Map<LocalDate, BigDecimal> stress =
                dailyMental(mental, MentalWellnessEntry::getStressLevel);

        Map<LocalDate, BigDecimal> energy =
                dailyMental(mental, MentalWellnessEntry::getEnergyLevel);

        List<CorrelationResponse> results = new ArrayList<>();

        results.add(correlation("Sleep", "Mood", sleep, mood));
        results.add(correlation("Sleep", "Stress", sleep, stress));
        results.add(correlation("Activity", "Mood", activity, mood));
        results.add(correlation("Activity", "Energy", activity, energy));
        results.add(correlation("Stress", "Energy", stress, energy));

        return results;
    }

    private CorrelationResponse correlation(
            String first,
            String second,
            Map<LocalDate, BigDecimal> firstValues,
            Map<LocalDate, BigDecimal> secondValues) {

        List<Double> x = new ArrayList<>();
        List<Double> y = new ArrayList<>();

        for (LocalDate date : firstValues.keySet()) {

            BigDecimal a = firstValues.get(date);
            BigDecimal b = secondValues.get(date);

            if (a != null && b != null) {
                x.add(a.doubleValue());
                y.add(b.doubleValue());
            }
        }

        int count = x.size();

        if (count < MIN_CORRELATION_DAYS) {
            return new CorrelationResponse(
                    first,
                    second,
                    null,
                    "INSUFFICIENT_DATA",
                    "At least five matching recorded days are required.",
                    count
            );
        }

        double coefficient = pearson(x, y);

        if (Double.isNaN(coefficient)) {
            return new CorrelationResponse(
                    first,
                    second,
                    null,
                    "INSUFFICIENT_VARIATION",
                    "The recorded values do not vary enough to calculate a correlation.",
                    count
            );
        }

        BigDecimal rounded = BigDecimal.valueOf(coefficient)
                .setScale(2, RoundingMode.HALF_UP);

        double absolute = Math.abs(coefficient);

        String strength;

        if (absolute >= 0.7) {
            strength = "STRONG";
        } else if (absolute >= 0.4) {
            strength = "MODERATE";
        } else if (absolute >= 0.2) {
            strength = "WEAK";
        } else {
            strength = "VERY_WEAK";
        }

        String interpretation;

        if (absolute < 0.2) {
            interpretation = "No meaningful linear relationship was observed in these records.";
        } else if (coefficient > 0) {
            interpretation = first + " and " + second
                    + " tended to increase together in the recorded data.";
        } else {
            interpretation = first + " and " + second
                    + " tended to move in opposite directions in the recorded data.";
        }

        return new CorrelationResponse(
                first,
                second,
                rounded,
                strength,
                interpretation + " This does not establish cause and effect.",
                count
        );
    }

    private double pearson(List<Double> x, List<Double> y) {

        double meanX = x.stream()
                .mapToDouble(Double::doubleValue)
                .average().orElse(0);

        double meanY = y.stream()
                .mapToDouble(Double::doubleValue)
                .average().orElse(0);

        double numerator = 0;
        double sumX = 0;
        double sumY = 0;

        for (int i = 0; i < x.size(); i++) {

            double dx = x.get(i) - meanX;
            double dy = y.get(i) - meanY;

            numerator += dx * dy;
            sumX += dx * dx;
            sumY += dy * dy;
        }

        double denominator = Math.sqrt(sumX * sumY);

        if (denominator == 0) {
            return Double.NaN;
        }

        return numerator / denominator;
    }

    // ----------------------------------------------------
    // CYCLE AND WELLNESS PATTERNS
    // ----------------------------------------------------

    private List<CyclePatternResponse> calculateCyclePatterns(
            List<WellnessEntry> physical,
            List<MentalWellnessEntry> mental,
            List<CycleEntry> cycles) {

        List<CyclePatternResponse> results = new ArrayList<>();

        Set<LocalDate> periodDates = new HashSet<>();

        for (CycleEntry cycle : cycles) {

            LocalDate start = cycle.getPeriodStartDate();
            LocalDate end = cycle.getPeriodEndDate();

            if (start == null) {
                continue;
            }

            if (end == null) {
                periodDates.add(start);
                continue;
            }

            LocalDate date = start;

            while (!date.isAfter(end)) {
                periodDates.add(date);
                date = date.plusDays(1);
            }
        }

        Map<LocalDate, BigDecimal> sleep =
                dailyPhysical(physical, WellnessEntry::getSleepHours);

        Map<LocalDate, BigDecimal> mood =
                dailyMental(mental, MentalWellnessEntry::getMoodScore);

        Map<LocalDate, BigDecimal> energy =
                dailyMental(mental, MentalWellnessEntry::getEnergyLevel);

        Map<LocalDate, BigDecimal> stress =
                dailyMental(mental, MentalWellnessEntry::getStressLevel);

        Set<LocalDate> allDates = new HashSet<>();
        allDates.addAll(sleep.keySet());
        allDates.addAll(mood.keySet());
        allDates.addAll(energy.keySet());
        allDates.addAll(stress.keySet());

        List<LocalDate> periodDays = allDates.stream()
                .filter(periodDates::contains)
                .toList();

        List<LocalDate> otherDays = allDates.stream()
                .filter(date -> !periodDates.contains(date))
                .toList();

        results.add(buildCycleGroup(
                "RECORDED_PERIOD_DAYS",
                periodDays, mood, energy, stress, sleep));

        results.add(buildCycleGroup(
                "OTHER_RECORDED_DAYS",
                otherDays, mood, energy, stress, sleep));

        return results;
    }

    private CyclePatternResponse buildCycleGroup(
            String group,
            List<LocalDate> dates,
            Map<LocalDate, BigDecimal> mood,
            Map<LocalDate, BigDecimal> energy,
            Map<LocalDate, BigDecimal> stress,
            Map<LocalDate, BigDecimal> sleep) {

        return new CyclePatternResponse(
                group,
                dates.size(),
                averageForDates(dates, mood),
                averageForDates(dates, energy),
                averageForDates(dates, stress),
                averageForDates(dates, sleep)
        );
    }

    private BigDecimal averageForDates(
            List<LocalDate> dates,
            Map<LocalDate, BigDecimal> values) {

        return average(dates.stream()
                .map(values::get)
                .filter(Objects::nonNull)
                .toList());
    }

    // ----------------------------------------------------
    // TREND ANALYSIS
    // ----------------------------------------------------

    private List<TrendResponse> calculateTrends(
            List<WellnessEntry> physical,
            List<MentalWellnessEntry> mental,
            LocalDate from,
            LocalDate to,
            LocalDate previousFrom,
            LocalDate previousTo) {

        List<TrendResponse> results = new ArrayList<>();

        addTrend(results, "Steps",
                physical, previousFrom, previousTo, from, to,
                e -> e.getSteps() == null ? null
                        : BigDecimal.valueOf(e.getSteps()));

        addTrend(results, "Sleep",
                physical, previousFrom, previousTo, from, to,
                WellnessEntry::getSleepHours);

        addTrend(results, "Hydration",
                physical, previousFrom, previousTo, from, to,
                e -> e.getWaterMl() == null ? null
                        : BigDecimal.valueOf(e.getWaterMl()));

        addTrend(results, "Mood",
                mental, previousFrom, previousTo, from, to,
                e -> e.getMoodScore() == null ? null
                        : BigDecimal.valueOf(e.getMoodScore()));

        addTrend(results, "Stress",
                mental, previousFrom, previousTo, from, to,
                e -> e.getStressLevel() == null ? null
                        : BigDecimal.valueOf(e.getStressLevel()));

        addTrend(results, "Energy",
                mental, previousFrom, previousTo, from, to,
                e -> e.getEnergyLevel() == null ? null
                        : BigDecimal.valueOf(e.getEnergyLevel()));

        return results;
    }

    private <T> void addTrend(
            List<TrendResponse> results,
            String metric,
            List<T> entries,
            LocalDate previousFrom,
            LocalDate previousTo,
            LocalDate from,
            LocalDate to,
            Function<T, BigDecimal> extractor) {

        List<BigDecimal> previous = entries.stream()
                .filter(e -> {
                    LocalDate date = getDate(e);
                    return within(date, previousFrom, previousTo);
                })
                .map(extractor)
                .filter(Objects::nonNull)
                .toList();

        List<BigDecimal> current = entries.stream()
                .filter(e -> {
                    LocalDate date = getDate(e);
                    return within(date, from, to);
                })
                .map(extractor)
                .filter(Objects::nonNull)
                .toList();

        BigDecimal previousAverage = average(previous);
        BigDecimal currentAverage = average(current);

        String direction;
        BigDecimal percentage = null;

        if (previous.isEmpty() || current.isEmpty()) {
            direction = "INSUFFICIENT_DATA";
        } else {
            BigDecimal difference =
                    currentAverage.subtract(previousAverage);

            if (previousAverage.compareTo(BigDecimal.ZERO) != 0) {
                percentage = difference
                        .divide(previousAverage.abs(), 4,
                                RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .setScale(2, RoundingMode.HALF_UP);
            }

            if (difference.abs().compareTo(
                    new BigDecimal("0.01")) <= 0) {
                direction = "STABLE";
            } else if (difference.compareTo(BigDecimal.ZERO) > 0) {
                direction = "INCREASED";
            } else {
                direction = "DECREASED";
            }
        }

        results.add(new TrendResponse(
                metric,
                previous.isEmpty() ? null : previousAverage,
                current.isEmpty() ? null : currentAverage,
                percentage,
                direction,
                previous.size() + current.size()
        ));
    }

    private LocalDate getDate(Object entry) {

        if (entry instanceof WellnessEntry e) {
            return e.getDate();
        }

        if (entry instanceof MentalWellnessEntry e) {
            return e.getDate();
        }

        return null;
    }

    // ----------------------------------------------------
    // RULE-BASED PERSONALIZED OBSERVATIONS
    // ----------------------------------------------------

    private List<PersonalizedInsightResponse> generateObservations(
            List<WellnessEntry> physical,
            List<MentalWellnessEntry> mental,
            List<CorrelationResponse> correlations,
            List<TrendResponse> trends,
            WellnessIndexResponse index) {

        List<PersonalizedInsightResponse> results =
                new ArrayList<>();

        averageDecimals(physical, WellnessEntry::getSleepHours)
                .filter(value -> value.compareTo(
                        BigDecimal.valueOf(7)) < 0)
                .ifPresent(value -> results.add(
                        new PersonalizedInsightResponse(
                                "PHYSICAL",
                                "Sleep pattern",
                                "Your recorded average sleep is below seven hours.",
                                "Average recorded sleep: " + value + " hours.",
                                "INFO"
                        )
                ));

        averageMentalIntegers(mental, MentalWellnessEntry::getStressLevel)
                .filter(value -> value >= 7)
                .ifPresent(value -> results.add(
                        new PersonalizedInsightResponse(
                                "MENTAL",
                                "Stress pattern",
                                "Your recorded stress average is relatively high on the tracking scale.",
                                "Average recorded stress level: " + value + " out of 10.",
                                "INFO"
                        )
                ));

        averageMentalIntegers(mental, MentalWellnessEntry::getMoodScore)
                .filter(value -> value <= 4)
                .ifPresent(value -> results.add(
                        new PersonalizedInsightResponse(
                                "MENTAL",
                                "Mood check-in",
                                "Your recorded mood scores have been on the lower end of your tracking scale.",
                                "Average recorded mood score: " + value + " out of 10.",
                                "INFO"
                        )
                ));

        for (CorrelationResponse correlation : correlations) {

            if (correlation.coefficient() != null
                    && Math.abs(correlation.coefficient().doubleValue()) >= 0.7
                    && correlation.matchedDays() >= MIN_CORRELATION_DAYS) {

                results.add(new PersonalizedInsightResponse(
                        "CROSS_WELLNESS",
                        correlation.firstMetric()
                                + " and " + correlation.secondMetric(),
                        correlation.interpretation(),
                        "Correlation coefficient: "
                                + correlation.coefficient()
                                + "; matching days: "
                                + correlation.matchedDays() + ".",
                        "INFO"
                ));
            }
        }

        for (TrendResponse trend : trends) {

            if ("INSUFFICIENT_DATA".equals(trend.direction())) {
                continue;
            }

            if (trend.changePercentage() != null
                    && trend.changePercentage().abs().compareTo(
                    BigDecimal.valueOf(20)) >= 0) {

                results.add(new PersonalizedInsightResponse(
                        "TREND",
                        trend.metric() + " change",
                        trend.metric() + " has changed noticeably compared with the previous period.",
                        "Previous average: " + trend.previousAverage()
                                + "; current average: " + trend.currentAverage()
                                + "; change: " + trend.changePercentage() + "%.",
                        "INFO"
                ));
            }
        }

        if (index.score() == null) {
            results.add(new PersonalizedInsightResponse(
                    "GENERAL",
                    "More records needed",
                    "Continue recording your physical and mental wellness to unlock your holistic wellness index.",
                    "There are not enough recorded measurements for a score.",
                    "INFO"
            ));
        }

        if (results.isEmpty()) {
            results.add(new PersonalizedInsightResponse(
                    "GENERAL",
                    "Keep building your wellness history",
                    "No strong patterns were identified in the selected period. Continue recording consistently to make future analysis more meaningful.",
                    "Observations are generated from available records using predefined Java rules.",
                    "INFO"
            ));
        }

        return results;
    }

    // ----------------------------------------------------
    // DAILY DATA HELPERS
    // ----------------------------------------------------

    private Map<LocalDate, BigDecimal> dailyPhysical(
            List<WellnessEntry> entries,
            Function<WellnessEntry, BigDecimal> extractor) {

        return entries.stream()
                .filter(e -> e.getDate() != null)
                .filter(e -> extractor.apply(e) != null)
                .collect(Collectors.groupingBy(
                        WellnessEntry::getDate,
                        TreeMap::new,
                        Collectors.collectingAndThen(
                                Collectors.mapping(
                                        extractor,
                                        Collectors.toList()),
                                this::average
                        )
                ));
    }

    private Map<LocalDate, BigDecimal> dailyMental(
            List<MentalWellnessEntry> entries,
            Function<MentalWellnessEntry, Integer> extractor) {

        return entries.stream()
                .filter(e -> e.getDate() != null)
                .filter(e -> extractor.apply(e) != null)
                .collect(Collectors.groupingBy(
                        MentalWellnessEntry::getDate,
                        TreeMap::new,
                        Collectors.collectingAndThen(
                                Collectors.mapping(
                                        e -> BigDecimal.valueOf(
                                                extractor.apply(e)),
                                        Collectors.toList()),
                                this::average
                        )
                ));
    }

    // ----------------------------------------------------
    // AVERAGE HELPERS
    // ----------------------------------------------------

    private BigDecimal average(List<BigDecimal> values) {

        if (values == null || values.isEmpty()) {
            return null;
        }

        BigDecimal total = values.stream()
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long count = values.stream()
                .filter(Objects::nonNull)
                .count();

        if (count == 0) {
            return null;
        }

        return total.divide(
                BigDecimal.valueOf(count),
                2,
                RoundingMode.HALF_UP);
    }

    private Optional<BigDecimal> averageDecimals(
            List<WellnessEntry> entries,
            Function<WellnessEntry, BigDecimal> extractor) {

        return Optional.ofNullable(average(
                entries.stream()
                        .map(extractor)
                        .filter(Objects::nonNull)
                        .toList()));
    }

    private Optional<Integer> averageIntegers(
            List<WellnessEntry> entries,
            Function<WellnessEntry, Integer> extractor) {

        BigDecimal value = average(
                entries.stream()
                        .map(extractor)
                        .filter(Objects::nonNull)
                        .map(BigDecimal::valueOf)
                        .toList());

        return Optional.ofNullable(value)
                .map(v -> v.setScale(0, RoundingMode.HALF_UP).intValue());
    }

    private Optional<Integer> averageMentalIntegers(
            List<MentalWellnessEntry> entries,
            Function<MentalWellnessEntry, Integer> extractor) {

        BigDecimal value = average(
                entries.stream()
                        .map(extractor)
                        .filter(Objects::nonNull)
                        .map(BigDecimal::valueOf)
                        .toList());

        return Optional.ofNullable(value)
                .map(v -> v.setScale(0, RoundingMode.HALF_UP).intValue());
    }
}
