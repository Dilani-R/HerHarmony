
package com.herharmony.controller;

import com.herharmony.dto.CycleEntryRequest;
import com.herharmony.dto.CycleEntryResponse;
import com.herharmony.service.CycleEntryService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cycles")
public class CycleEntryController {

    private final CycleEntryService cycleService;

    public CycleEntryController(CycleEntryService cycleService) {
        this.cycleService = cycleService;
    }

    @PostMapping
    public ResponseEntity<CycleEntryResponse> createEntry(
            Authentication authentication,
            @Valid @RequestBody CycleEntryRequest request) {

        CycleEntryResponse response = cycleService.createEntry(
                authentication.getName(),
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<CycleEntryResponse>> getAllEntries(
            Authentication authentication) {

        return ResponseEntity.ok(
                cycleService.getAllEntries(authentication.getName())
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<CycleEntryResponse> getEntry(
            @PathVariable String id,
            Authentication authentication) {

        return ResponseEntity.ok(
                cycleService.getEntry(id, authentication.getName())
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<CycleEntryResponse> updateEntry(
            @PathVariable String id,
            Authentication authentication,
            @Valid @RequestBody CycleEntryRequest request) {

        return ResponseEntity.ok(
                cycleService.updateEntry(
                        id,
                        authentication.getName(),
                        request
                )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteEntry(
            @PathVariable String id,
            Authentication authentication) {

        cycleService.deleteEntry(id, authentication.getName());

        return ResponseEntity.ok(
                Map.of("message", "Cycle record deleted successfully.")
        );
    }
}
