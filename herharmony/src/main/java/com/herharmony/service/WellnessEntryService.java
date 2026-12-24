
package com.herharmony.service;

import com.herharmony.dto.WellnessEntryRequest;
import com.herharmony.dto.WellnessEntryResponse;
import com.herharmony.model.WellnessEntry;
import com.herharmony.repository.WellnessEntryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class WellnessEntryService {

    private final WellnessEntryRepository repository;

    public WellnessEntryService(WellnessEntryRepository repository) {
        this.repository = repository;
    }

    public WellnessEntryResponse create(
            String email, WellnessEntryRequest request) {

        if (repository.existsByUserEmailAndDate(
                email, request.getDate())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A wellness record already exists for this date. Update that record instead.");
        }

        WellnessEntry entry = new WellnessEntry();
        entry.setUserEmail(email);

        applyRequest(entry, request);

        LocalDateTime now = LocalDateTime.now();
        entry.setCreatedAt(now);
        entry.setUpdatedAt(now);

        return toResponse(repository.save(entry));
    }

    public List<WellnessEntryResponse> getAll(String email) {
        return repository.findByUserEmailOrderByDateDesc(email)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public WellnessEntryResponse getById(String id, String email) {
        return toResponse(findEntry(id, email));
    }

    public WellnessEntryResponse update(
            String id, String email, WellnessEntryRequest request) {

        WellnessEntry entry = findEntry(id, email);

        var duplicate = repository.existsByUserEmailAndDate(
                email, request.getDate());

        if (duplicate && !entry.getDate().equals(request.getDate())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another wellness record already exists for this date.");
        }

        applyRequest(entry, request);
        entry.setUpdatedAt(LocalDateTime.now());

        return toResponse(repository.save(entry));
    }

    public void delete(String id, String email) {
        WellnessEntry entry = findEntry(id, email);
        repository.delete(entry);
    }

    private WellnessEntry findEntry(String id, String email) {
        return repository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Wellness record not found."));
    }

    private void applyRequest(
            WellnessEntry entry, WellnessEntryRequest request) {

        entry.setDate(request.getDate());
        entry.setSteps(request.getSteps());
        entry.setActiveMinutes(request.getActiveMinutes());
        entry.setWaterMl(request.getWaterMl());
        entry.setSleepHours(request.getSleepHours());
        entry.setExerciseType(request.getExerciseType());
        entry.setExerciseMinutes(request.getExerciseMinutes());
        entry.setNotes(request.getNotes());
    }

    private WellnessEntryResponse toResponse(WellnessEntry entry) {
        return new WellnessEntryResponse(
                entry.getId(),
                entry.getDate(),
                entry.getSteps(),
                entry.getActiveMinutes(),
                entry.getWaterMl(),
                entry.getSleepHours(),
                entry.getExerciseType(),
                entry.getExerciseMinutes(),
                entry.getNotes(),
                entry.getCreatedAt(),
                entry.getUpdatedAt()
        );
    }
}
