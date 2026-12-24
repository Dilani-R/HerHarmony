
package com.herharmony.repository;

import com.herharmony.model.WellnessReminder;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface WellnessReminderRepository
        extends MongoRepository<WellnessReminder, String> {

    List<WellnessReminder>
        findByUserEmailOrderByCreatedAtDesc(String userEmail);

    Optional<WellnessReminder> findByIdAndUserEmail(
            String id, String userEmail);

    List<WellnessReminder> findByEnabledTrue();
}
