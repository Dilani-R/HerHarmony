
package com.herharmony.controller;

import com.herharmony.dto.WellnessEntryRequest;
import com.herharmony.dto.WellnessEntryResponse;
import com.herharmony.service.WellnessEntryService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wellness")
public class WellnessEntryController {

    private final WellnessEntryService service;

    public WellnessEntryController(WellnessEntryService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<WellnessEntryResponse> create(
            Authentication authentication,
            @Valid @RequestBody WellnessEntryRequest request) {

        WellnessEntryResponse response = service.create(
                authentication.getName(), request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<WellnessEntryResponse>> getAll(
            Authentication authentication) {

        return ResponseEntity.ok(
                service.getAll(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<WellnessEntryResponse> getById(
            @PathVariable String id,
            Authentication authentication) {

        return ResponseEntity.ok(
                service.getById(id, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<WellnessEntryResponse> update(
            @PathVariable String id,
            Authentication authentication,
            @Valid @RequestBody WellnessEntryRequest request) {

        return ResponseEntity.ok(
                service.update(id, authentication.getName(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(
            @PathVariable String id,
            Authentication authentication) {

        service.delete(id, authentication.getName());

        return ResponseEntity.ok(
                Map.of("message", "Wellness record deleted successfully."));
    }
}
