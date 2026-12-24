
package com.herharmony.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "article_bookmarks")
public class ArticleBookmark {

    @Id
    private String id;

    private String userEmail;
    private String articleId;
    private LocalDateTime createdAt;

    public ArticleBookmark() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getArticleId() { return articleId; }
    public void setArticleId(String articleId) {
        this.articleId = articleId;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
