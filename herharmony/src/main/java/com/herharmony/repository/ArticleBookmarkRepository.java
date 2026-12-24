
package com.herharmony.repository;

import com.herharmony.model.ArticleBookmark;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ArticleBookmarkRepository
        extends MongoRepository<ArticleBookmark, String> {

    List<ArticleBookmark>
        findByUserEmailOrderByCreatedAtDesc(String userEmail);

    Optional<ArticleBookmark>
        findByUserEmailAndArticleId(
                String userEmail, String articleId);

    boolean existsByUserEmailAndArticleId(
            String userEmail, String articleId);
}
