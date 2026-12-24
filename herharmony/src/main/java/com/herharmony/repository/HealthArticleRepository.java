
package com.herharmony.repository;

import com.herharmony.model.HealthArticle;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface HealthArticleRepository
        extends MongoRepository<HealthArticle, String> {

    List<HealthArticle>
        findByPublishedTrueOrderByPublishedAtDesc();

    Optional<HealthArticle>
        findBySlugAndPublishedTrue(String slug);

    List<HealthArticle>
        findByCategoryIgnoreCaseAndPublishedTrueOrderByPublishedAtDesc(
                String category);
}
