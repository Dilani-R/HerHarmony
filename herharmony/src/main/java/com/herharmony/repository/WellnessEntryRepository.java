
package com.herharmony.repository;

import com.herharmony.model.WellnessEntry;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WellnessEntryRepository
        extends MongoRepository<WellnessEntry, String> {

    List<WellnessEntry> findByUserEmailOrderByDateDesc(String userEmail);

    Optional<WellnessEntry> findByIdAndUserEmail(
            String id, String userEmail);

    boolean existsByUserEmailAndDate(
            String userEmail, LocalDate date);
}
