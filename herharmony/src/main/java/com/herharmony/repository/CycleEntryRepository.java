
package com.herharmony.repository;

import com.herharmony.model.CycleEntry;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CycleEntryRepository
        extends MongoRepository<CycleEntry, String> {

    List<CycleEntry> findByUserEmailOrderByPeriodStartDateDesc(
            String userEmail);

    Optional<CycleEntry> findByIdAndUserEmail(
            String id,
            String userEmail);
}
