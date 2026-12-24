
package com.herharmony.service;

import com.herharmony.dto.CycleEntryRequest;
import com.herharmony.dto.CycleEntryResponse;
import com.herharmony.model.CycleEntry;
import com.herharmony.repository.CycleEntryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
public class CycleEntryService {

    private final CycleEntryRepository cycleRepository;

    private static final Set<String> ALLOWED_FLOW_LEVELS =
            Set.of("LIGHT", "MEDIUM", "HEAVY", "UNKNOWN");

    public CycleEntryService(CycleEntryRepository cycleRepository) {
        this.cycleRepository = cycleRepository;
    }

    public CycleEntryResponse createEntry(
            String email,
            CycleEntryRequest request) {

        validateRequest(request);

        CycleEntry entry = new CycleEntry();

        entry.setUserEmail(email);
        applyRequest(entry, request);

        LocalDateTime now = LocalDateTime.now();
        entry.setCreatedAt(now);
        entry.setUpdatedAt(now);

        return toResponse(cycleRepository.save(entry));
    }

    public List<CycleEntryResponse> getAllEntries(String email) {

        return cycleRepository
                .findByUserEmailOrderByPeriodStartDateDesc(email)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CycleEntryResponse getEntry(String id, String email) {

        return toResponse(findEntry(id, email));
    }

    public CycleEntryResponse updateEntry(
            String id,
            String email,
            CycleEntryRequest request) {

        validateRequest(request);

        CycleEntry entry = findEntry(id, email);

        applyRequest(entry, request);
        entry.setUpdatedAt(LocalDateTime.now());

        return toResponse(cycleRepository.save(entry));
    }

    public void deleteEntry(String id, String email) {

        CycleEntry entry = findEntry(id, email);
        cycleRepository.delete(entry);
    }

    private CycleEntry findEntry(String id, String email) {

        return cycleRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cycle record not found."
                ));
    }

    private void validateRequest(CycleEntryRequest request) {

        if (request.getPeriodEndDate() != null
                && request.getPeriodEndDate()
                        .isBefore(request.getPeriodStartDate())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Period end date cannot be before start date."
            );
        }

        String flow = request.getFlowLevel();

        if (flow != null && !ALLOWED_FLOW_LEVELS.contains(
                flow.trim().toUpperCase())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Flow level must be LIGHT, MEDIUM, HEAVY or UNKNOWN."
            );
        }
    }

    private void applyRequest(
            CycleEntry entry,
            CycleEntryRequest request) {

        entry.setPeriodStartDate(request.getPeriodStartDate());
        entry.setPeriodEndDate(request.getPeriodEndDate());

        String flow = request.getFlowLevel();

        entry.setFlowLevel(
                flow == null || flow.isBlank()
                        ? "UNKNOWN"
                        : flow.trim().toUpperCase()
        );

        entry.setSymptoms(
                request.getSymptoms() == null
                        ? List.of()
                        : request.getSymptoms().stream()
                                .filter(s -> s != null && !s.isBlank())
                                .map(String::trim)
                                .toList()
        );

        entry.setNotes(request.getNotes());
    }

    private CycleEntryResponse toResponse(CycleEntry entry) {

        return new CycleEntryResponse(
                entry.getId(),
                entry.getPeriodStartDate(),
                entry.getPeriodEndDate(),
                entry.getFlowLevel(),
                entry.getSymptoms(),
                entry.getNotes(),
                entry.getCreatedAt(),
                entry.getUpdatedAt()
        );
    }
}
