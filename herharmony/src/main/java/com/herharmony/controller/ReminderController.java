
package com.herharmony.controller;

import com.herharmony.dto.ReminderRequest;
import com.herharmony.dto.ReminderResponse;
import com.herharmony.service.ReminderService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reminders")
public class ReminderController {

    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @PostMapping
    public ResponseEntity<ReminderResponse> createReminder(
            Authentication authentication,
            @RequestBody ReminderRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reminderService.createReminder(
                        authentication.getName(), request
                ));
    }

    @GetMapping
    public ResponseEntity<List<ReminderResponse>> getReminders(
            Authentication authentication) {

        return ResponseEntity.ok(
                reminderService.getReminders(authentication.getName())
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReminderResponse> updateReminder(
            Authentication authentication,
            @PathVariable String id,
            @RequestBody ReminderRequest request) {

        return ResponseEntity.ok(
                reminderService.updateReminder(
                        authentication.getName(), id, request
                )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteReminder(
            Authentication authentication,
            @PathVariable String id) {

        reminderService.deleteReminder(authentication.getName(), id);

        return ResponseEntity.ok(
                Map.of("message", "Reminder deleted successfully.")
        );
    }
}
