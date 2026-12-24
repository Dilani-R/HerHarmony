
package com.herharmony.service;

import com.herharmony.dto.MentalWellnessRequest;
import com.herharmony.dto.MentalWellnessResponse;
import com.herharmony.model.MentalWellnessEntry;
import com.herharmony.repository.MentalWellnessRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class MentalWellnessService {

    private final MentalWellnessRepository repository;

    private static final Set<String> ALLOWED_MOODS = Set.of(
        "HAPPY", "CALM", "NEUTRAL", "SAD",
        "ANXIOUS", "STRESSED", "ANGRY", "TIRED",
        "GRATEFUL", "OVERWHELMED"
    );

    public MentalWellnessService(MentalWellnessRepository repository) {
        this.repository = repository;
    }

    public MentalWellnessResponse create(
            String email, MentalWellnessRequest request) {

        validateMood(request.getMood());

        if (repository.existsByUserEmailAndDate(
                email, request.getDate())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "A mental wellness entry already exists for this date."
            );
        }

        MentalWellnessEntry entry = new MentalWellnessEntry();
        entry.setUserEmail(email);

        applyRequest(entry, request);

        LocalDateTime now = LocalDateTime.now();
        entry.setCreatedAt(now);
        entry.setUpdatedAt(now);

        return toResponse(repository.save(entry));
    }

    public List<MentalWellnessResponse> getAll(String email) {
        return repository.findByUserEmailOrderByDateDesc(email)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public List<MentalWellnessResponse> getByDateRange(
        String email, LocalDate from, LocalDate to) {

    if (from == null || to == null || from.isAfter(to)) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid date range."
        );
    }

    if (to.isAfter(LocalDate.now())) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "End date cannot be in the future."
        );
    }

    return repository.findByUserEmailOrderByDateDesc(email)
            .stream()
            .filter(entry ->
                    !entry.getDate().isBefore(from)
                    && !entry.getDate().isAfter(to))
            .map(this::toResponse)
            .toList();
}

    public MentalWellnessResponse getById(String id, String email) {
        return toResponse(findEntry(id, email));
    }

    public MentalWellnessResponse update(
            String id, String email, MentalWellnessRequest request) {

        validateMood(request.getMood());

        MentalWellnessEntry entry = findEntry(id, email);

        boolean duplicate = repository.existsByUserEmailAndDate(
            email, request.getDate());

        if (duplicate && !entry.getDate().equals(request.getDate())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Another entry already exists for this date."
            );
        }

        applyRequest(entry, request);
        entry.setUpdatedAt(LocalDateTime.now());

        return toResponse(repository.save(entry));
    }

    public void delete(String id, String email) {
        repository.delete(findEntry(id, email));
    }

    private void validateMood(String mood) {
        if (mood == null ||
            !ALLOWED_MOODS.contains(mood.trim().toUpperCase(Locale.ROOT))) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Mood must be one of the supported mood options."
            );
        }
    }

    private MentalWellnessEntry findEntry(
            String id, String email) {

        return repository.findByIdAndUserEmail(id, email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Mental wellness entry not found."
            ));
    }

    private void applyRequest(
            MentalWellnessEntry entry,
            MentalWellnessRequest request) {

        entry.setDate(request.getDate());
        entry.setMood(request.getMood().trim().toUpperCase(Locale.ROOT));
        entry.setMoodScore(request.getMoodScore());
        entry.setStressLevel(request.getStressLevel());
        entry.setEnergyLevel(request.getEnergyLevel());

        entry.setFeelings(
            request.getFeelings() == null
                ? List.of()
                : request.getFeelings().stream()
                    .filter(f -> f != null && !f.isBlank())
                    .map(String::trim)
                    .toList()
        );

        entry.setJournalEntry(request.getJournalEntry());
    }

    private MentalWellnessResponse toResponse(
            MentalWellnessEntry entry) {

        return new MentalWellnessResponse(
            entry.getId(),
            entry.getDate(),
            entry.getMood(),
            entry.getMoodScore(),
            entry.getStressLevel(),
            entry.getEnergyLevel(),
            entry.getFeelings(),
            entry.getJournalEntry(),
            entry.getCreatedAt(),
            entry.getUpdatedAt()
        );
    }
}
