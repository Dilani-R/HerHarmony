
package com.herharmony.controller;

import com.herharmony.dto.NotificationResponse;
import com.herharmony.service.ReminderService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final ReminderService reminderService;

    public NotificationController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getNotifications(
            Authentication authentication) {

        return ResponseEntity.ok(
                reminderService.getNotifications(authentication.getName())
        );
    }

    @GetMapping("/unread")
    public ResponseEntity<List<NotificationResponse>> getUnread(
            Authentication authentication) {

        return ResponseEntity.ok(
                reminderService.getUnreadNotifications(
                        authentication.getName()
                )
        );
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
            Authentication authentication,
            @PathVariable String id) {

        return ResponseEntity.ok(
                reminderService.markAsRead(
                        authentication.getName(), id
                )
        );
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, String>> markAllAsRead(
            Authentication authentication) {

        reminderService.markAllAsRead(authentication.getName());

        return ResponseEntity.ok(
                Map.of("message", "All notifications marked as read.")
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteNotification(
            Authentication authentication,
            @PathVariable String id) {

        reminderService.deleteNotification(
                authentication.getName(), id
        );

        return ResponseEntity.ok(
                Map.of("message", "Notification deleted successfully.")
        );
    }
}
