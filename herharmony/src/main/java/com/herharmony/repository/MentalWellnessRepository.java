
package com.herharmony.repository;

import com.herharmony.model.MentalWellnessEntry;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MentalWellnessRepository
        extends MongoRepository<MentalWellnessEntry, String> {

    // Get all entries belonging to a user, newest first
    List<MentalWellnessEntry>
    findByUserEmailOrderByDateDesc(String userEmail);

    // Get entries belonging to a user within a date range
    List<MentalWellnessEntry>
    findByUserEmailAndDateBetweenOrderByDateDesc(
            String userEmail,
            LocalDate from,
            LocalDate to
    );

    // Find one entry only if it belongs to the authenticated user
    Optional<MentalWellnessEntry>
    findByIdAndUserEmail(String id, String userEmail);

    // Check whether the user already has an entry for a date
    boolean existsByUserEmailAndDate(
            String userEmail,
            LocalDate date
    );
}
