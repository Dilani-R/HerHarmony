
package com.herharmony.controller;

import com.herharmony.dto.MentalWellnessRequest;
import com.herharmony.dto.MentalWellnessResponse;
import com.herharmony.service.MentalWellnessService;

import jakarta.validation.Valid;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mental-wellness")
public class MentalWellnessController {

    private final MentalWellnessService service;

    public MentalWellnessController(MentalWellnessService service) {
        this.service = service;
    }

    // Create a mental wellness entry
    @PostMapping
    public ResponseEntity<MentalWellnessResponse> create(
            Authentication authentication,
            @Valid @RequestBody MentalWellnessRequest request) {

        MentalWellnessResponse response = service.create(
                authentication.getName(),
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all entries for the authenticated user
    @GetMapping
    public ResponseEntity<List<MentalWellnessResponse>> getAll(
            Authentication authentication) {

        return ResponseEntity.ok(
                service.getAll(authentication.getName())
        );
    }

    // Get entries within a specified date range
    @GetMapping("/range")
    public ResponseEntity<List<MentalWellnessResponse>> getByDateRange(
            Authentication authentication,

            @RequestParam("from")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @RequestParam("to")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to) {

        List<MentalWellnessResponse> results =
                service.getByDateRange(
                        authentication.getName(),
                        from,
                        to
                );

        return ResponseEntity.ok(results);
    }

    // Get one entry by ID
    @GetMapping("/{id}")
    public ResponseEntity<MentalWellnessResponse> getById(
            @PathVariable String id,
            Authentication authentication) {

        return ResponseEntity.ok(
                service.getById(id, authentication.getName())
        );
    }

    // Update an existing entry
    @PutMapping("/{id}")
    public ResponseEntity<MentalWellnessResponse> update(
            @PathVariable String id,
            Authentication authentication,
            @Valid @RequestBody MentalWellnessRequest request) {

        return ResponseEntity.ok(
                service.update(
                        id,
                        authentication.getName(),
                        request
                )
        );
    }

    // Delete an entry
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(
            @PathVariable String id,
            Authentication authentication) {

        service.delete(id, authentication.getName());

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Mental wellness entry deleted successfully."
                )
        );
    }
}
