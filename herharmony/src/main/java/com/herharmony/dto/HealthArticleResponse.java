
package com.herharmony.dto;

import java.time.LocalDateTime;
import java.util.List;

public class HealthArticleResponse {

    private String id;
    private String title;
    private String slug;
    private String summary;
    private String content;
    private String category;
    private List<String> tags;
    private String author;
    private Integer readingTimeMinutes;
    private String coverImageUrl;
    private LocalDateTime publishedAt;

    public HealthArticleResponse(
            String id, String title, String slug,
            String summary, String content, String category,
            List<String> tags, String author,
            Integer readingTimeMinutes, String coverImageUrl,
            LocalDateTime publishedAt) {

        this.id = id;
        this.title = title;
        this.slug = slug;
        this.summary = summary;
        this.content = content;
        this.category = category;
        this.tags = tags;
        this.author = author;
        this.readingTimeMinutes = readingTimeMinutes;
        this.coverImageUrl = coverImageUrl;
        this.publishedAt = publishedAt;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getSummary() { return summary; }
    public String getContent() { return content; }
    public String getCategory() { return category; }
    public List<String> getTags() { return tags; }
    public String getAuthor() { return author; }
    public Integer getReadingTimeMinutes() {
        return readingTimeMinutes;
    }
    public String getCoverImageUrl() { return coverImageUrl; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
}
