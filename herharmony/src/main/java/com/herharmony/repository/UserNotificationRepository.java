
package com.herharmony.repository;

import com.herharmony.model.UserNotification;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserNotificationRepository
        extends MongoRepository<UserNotification, String> {

    List<UserNotification>
        findByUserEmailOrderByCreatedAtDesc(String userEmail);

    List<UserNotification>
        findByUserEmailAndReadFalseOrderByCreatedAtDesc(
                String userEmail);

    Optional<UserNotification> findByIdAndUserEmail(
            String id, String userEmail);
}
