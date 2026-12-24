
package com.herharmony.dto;

import java.time.LocalDateTime;

public class BookmarkResponse {

    private String id;
    private LocalDateTime savedAt;
    private HealthArticleResponse article;

    public BookmarkResponse(
            String id,
            LocalDateTime savedAt,
            HealthArticleResponse article) {

        this.id = id;
        this.savedAt = savedAt;
        this.article = article;
    }

    public String getId() { return id; }
    public LocalDateTime getSavedAt() { return savedAt; }
    public HealthArticleResponse getArticle() { return article; }
}
