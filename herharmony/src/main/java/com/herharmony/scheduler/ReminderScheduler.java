
package com.herharmony.scheduler;

import com.herharmony.model.WellnessReminder;
import com.herharmony.model.UserNotification;
import com.herharmony.repository.WellnessReminderRepository;
import com.herharmony.repository.UserNotificationRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Component
public class ReminderScheduler {

    private final WellnessReminderRepository reminderRepository;
    private final UserNotificationRepository notificationRepository;

    public ReminderScheduler(
            WellnessReminderRepository reminderRepository,
            UserNotificationRepository notificationRepository) {

        this.reminderRepository = reminderRepository;
        this.notificationRepository = notificationRepository;
    }

    @Scheduled(fixedRate = 60000)
    public void checkReminders() {

        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();

        LocalTime currentTime = now.toLocalTime()
                .withSecond(0)
                .withNano(0);

        DayOfWeek todayName = today.getDayOfWeek();

        List<WellnessReminder> reminders =
                reminderRepository.findByEnabledTrue();

        for (WellnessReminder reminder : reminders) {

            if (reminder.getReminderTime() == null
                    || reminder.getDaysOfWeek() == null) {
                continue;
            }

            if (!reminder.getReminderTime().equals(currentTime)) {
                continue;
            }

            if (!reminder.getDaysOfWeek()
                    .contains(todayName.name())) {
                continue;
            }

            if (today.equals(reminder.getLastTriggeredDate())) {
                continue;
            }

            UserNotification notification = new UserNotification();

            notification.setUserEmail(reminder.getUserEmail());
            notification.setTitle(reminder.getTitle());
            notification.setMessage(reminder.getMessage());
            notification.setType(reminder.getType());
            notification.setRead(false);
            notification.setCreatedAt(now);

            notificationRepository.save(notification);

            reminder.setLastTriggeredDate(today);
            reminder.setUpdatedAt(now);

            reminderRepository.save(reminder);
        }
    }
}
