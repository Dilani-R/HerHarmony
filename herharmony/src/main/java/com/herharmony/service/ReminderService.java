
package com.herharmony.service;

import com.herharmony.dto.ReminderRequest;
import com.herharmony.dto.ReminderResponse;
import com.herharmony.dto.NotificationResponse;
import com.herharmony.model.WellnessReminder;
import com.herharmony.model.UserNotification;
import com.herharmony.repository.WellnessReminderRepository;
import com.herharmony.repository.UserNotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class ReminderService {

    private final WellnessReminderRepository reminderRepository;
    private final UserNotificationRepository notificationRepository;

    private static final Set<String> VALID_TYPES = Set.of(
            "HYDRATION",
            "CYCLE",
            "SLEEP",
            "EXERCISE",
            "GENERAL"
    );

    public ReminderService(
            WellnessReminderRepository reminderRepository,
            UserNotificationRepository notificationRepository) {

        this.reminderRepository = reminderRepository;
        this.notificationRepository = notificationRepository;
    }

    // CREATE REMINDER
    public ReminderResponse createReminder(
            String email, ReminderRequest request) {

        validateRequest(request);

        LocalDateTime now = LocalDateTime.now();

        WellnessReminder reminder = new WellnessReminder();

        reminder.setUserEmail(email);
        reminder.setTitle(request.title().trim());
        reminder.setMessage(request.message().trim());
        reminder.setType(request.type().toUpperCase(Locale.ROOT));
        reminder.setReminderTime(request.reminderTime());
        reminder.setDaysOfWeek(normalizeDays(request.daysOfWeek()));
        reminder.setEnabled(
                request.enabled() == null || request.enabled()
        );
        reminder.setCreatedAt(now);
        reminder.setUpdatedAt(now);

        return toReminderResponse(reminderRepository.save(reminder));
    }

    // GET ALL REMINDERS FOR A USER
    public List<ReminderResponse> getReminders(String email) {

        return reminderRepository
                .findByUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::toReminderResponse)
                .toList();
    }

    // UPDATE REMINDER
    public ReminderResponse updateReminder(
            String email,
            String id,
            ReminderRequest request) {

        validateRequest(request);

        WellnessReminder reminder =
                reminderRepository.findByIdAndUserEmail(id, email)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Reminder not found."
                                )
                        );

        reminder.setTitle(request.title().trim());
        reminder.setMessage(request.message().trim());
        reminder.setType(request.type().toUpperCase(Locale.ROOT));
        reminder.setReminderTime(request.reminderTime());
        reminder.setDaysOfWeek(normalizeDays(request.daysOfWeek()));

        if (request.enabled() != null) {
            reminder.setEnabled(request.enabled());
        }

        reminder.setUpdatedAt(LocalDateTime.now());

        return toReminderResponse(reminderRepository.save(reminder));
    }

    // DELETE REMINDER
    public void deleteReminder(String email, String id) {

        WellnessReminder reminder =
                reminderRepository.findByIdAndUserEmail(id, email)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Reminder not found."
                                )
                        );

        reminderRepository.delete(reminder);
    }

    // GET ALL NOTIFICATIONS
    public List<NotificationResponse> getNotifications(String email) {

        return notificationRepository
                .findByUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::toNotificationResponse)
                .toList();
    }

    // GET UNREAD NOTIFICATIONS
    public List<NotificationResponse> getUnreadNotifications(
            String email) {

        return notificationRepository
                .findByUserEmailAndReadFalseOrderByCreatedAtDesc(email)
                .stream()
                .map(this::toNotificationResponse)
                .toList();
    }

    // MARK ONE NOTIFICATION AS READ
    public NotificationResponse markAsRead(
            String email, String id) {

        UserNotification notification =
                notificationRepository.findByIdAndUserEmail(id, email)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Notification not found."
                                )
                        );

        notification.setRead(true);

        return toNotificationResponse(
                notificationRepository.save(notification)
        );
    }

    // MARK ALL NOTIFICATIONS AS READ
    public void markAllAsRead(String email) {

        List<UserNotification> notifications =
                notificationRepository
                        .findByUserEmailAndReadFalseOrderByCreatedAtDesc(
                                email
                        );

        notifications.forEach(notification ->
                notification.setRead(true)
        );

        notificationRepository.saveAll(notifications);
    }

    // DELETE NOTIFICATION
    public void deleteNotification(String email, String id) {

        UserNotification notification =
                notificationRepository.findByIdAndUserEmail(id, email)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Notification not found."
                                )
                        );

        notificationRepository.delete(notification);
    }

    // VALIDATION
    private void validateRequest(ReminderRequest request) {

        if (request == null
                || request.title() == null
                || request.title().isBlank()
                || request.message() == null
                || request.message().isBlank()
                || request.type() == null
                || request.reminderTime() == null
                || request.daysOfWeek() == null
                || request.daysOfWeek().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "All reminder fields are required."
            );
        }

        if (!VALID_TYPES.contains(
                request.type().toUpperCase(Locale.ROOT))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid reminder type."
            );
        }

        if (request.title().length() > 100
                || request.message().length() > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Title or message is too long."
            );
        }

        for (String day : request.daysOfWeek()) {
            try {
                DayOfWeek.valueOf(day.toUpperCase(Locale.ROOT));
            } catch (Exception exception) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid weekday: " + day
                );
            }
        }
    }

    private List<String> normalizeDays(List<String> days) {

        return days.stream()
                .map(day -> day.toUpperCase(Locale.ROOT))
                .distinct()
                .toList();
    }

    private ReminderResponse toReminderResponse(
            WellnessReminder reminder) {

        return new ReminderResponse(
                reminder.getId(),
                reminder.getTitle(),
                reminder.getMessage(),
                reminder.getType(),
                reminder.getReminderTime(),
                reminder.getDaysOfWeek(),
                reminder.isEnabled(),
                reminder.getCreatedAt(),
                reminder.getUpdatedAt()
        );
    }

    private NotificationResponse toNotificationResponse(
            UserNotification notification) {

        return new NotificationResponse(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
