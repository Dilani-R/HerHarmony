
package com.herharmony.service;

import com.herharmony.dto.BookmarkResponse;
import com.herharmony.dto.HealthArticleResponse;

import com.herharmony.model.ArticleBookmark;
import com.herharmony.model.HealthArticle;

import com.herharmony.repository.ArticleBookmarkRepository;
import com.herharmony.repository.HealthArticleRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class HealthEducationService {

    private final HealthArticleRepository articleRepository;
    private final ArticleBookmarkRepository bookmarkRepository;

    public HealthEducationService(
            HealthArticleRepository articleRepository,
            ArticleBookmarkRepository bookmarkRepository) {

        this.articleRepository = articleRepository;
        this.bookmarkRepository = bookmarkRepository;
    }

    // Get all published articles
    public List<HealthArticleResponse> getAllArticles() {
        return articleRepository
                .findByPublishedTrueOrderByPublishedAtDesc()
                .stream()
                .map(this::toArticleResponse)
                .toList();
    }

    // Get articles by category
    public List<HealthArticleResponse> getByCategory(
            String category) {

        return articleRepository
                .findByCategoryIgnoreCaseAndPublishedTrueOrderByPublishedAtDesc(
                        category.trim())
                .stream()
                .map(this::toArticleResponse)
                .toList();
    }

    // Get available categories
    public List<String> getCategories() {
        return articleRepository
                .findByPublishedTrueOrderByPublishedAtDesc()
                .stream()
                .map(HealthArticle::getCategory)
                .filter(c -> c != null && !c.isBlank())
                .map(String::trim)
                .distinct()
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();
    }

    // Get article by slug
    public HealthArticleResponse getBySlug(String slug) {
        HealthArticle article = articleRepository
                .findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Published article not found."));

        return toArticleResponse(article);
    }

    // Search article title, summary, content and tags
    public List<HealthArticleResponse> search(String query) {

        if (query == null || query.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Search query cannot be empty.");
        }

        String searchTerm = query.trim().toLowerCase(Locale.ROOT);

        return articleRepository
                .findByPublishedTrueOrderByPublishedAtDesc()
                .stream()
                .filter(article ->
                        contains(article.getTitle(), searchTerm)
                        || contains(article.getSummary(), searchTerm)
                        || contains(article.getContent(), searchTerm)
                        || (article.getTags() != null
                            && article.getTags().stream()
                                .anyMatch(tag ->
                                    contains(tag, searchTerm))))
                .map(this::toArticleResponse)
                .toList();
    }

    // Save an article to a user's bookmarks
    public BookmarkResponse addBookmark(
            String email, String articleId) {

        HealthArticle article = articleRepository.findById(articleId)
                .filter(HealthArticle::isPublished)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Published article not found."));

        if (bookmarkRepository.existsByUserEmailAndArticleId(
                email, articleId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This article is already bookmarked.");
        }

        ArticleBookmark bookmark = new ArticleBookmark();
        bookmark.setUserEmail(email);
        bookmark.setArticleId(articleId);
        bookmark.setCreatedAt(LocalDateTime.now());

        ArticleBookmark saved = bookmarkRepository.save(bookmark);

        return new BookmarkResponse(
                saved.getId(),
                saved.getCreatedAt(),
                toArticleResponse(article)
        );
    }

    // Get only the authenticated user's bookmarks
    public List<BookmarkResponse> getBookmarks(String email) {

        return bookmarkRepository
                .findByUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(bookmark -> {

                    HealthArticle article = articleRepository
                            .findById(bookmark.getArticleId())
                            .filter(HealthArticle::isPublished)
                            .orElse(null);

                    if (article == null) {
                        return null;
                    }

                    return new BookmarkResponse(
                            bookmark.getId(),
                            bookmark.getCreatedAt(),
                            toArticleResponse(article)
                    );
                })
                .filter(bookmark -> bookmark != null)
                .toList();
    }

    // Remove a bookmark belonging to the authenticated user
    public void removeBookmark(String email, String articleId) {

        ArticleBookmark bookmark = bookmarkRepository
                .findByUserEmailAndArticleId(email, articleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bookmark not found."));

        bookmarkRepository.delete(bookmark);
    }

    private boolean contains(String value, String query) {
        return value != null
                && value.toLowerCase(Locale.ROOT).contains(query);
    }

    private HealthArticleResponse toArticleResponse(
            HealthArticle article) {

        return new HealthArticleResponse(
                article.getId(),
                article.getTitle(),
                article.getSlug(),
                article.getSummary(),
                article.getContent(),
                article.getCategory(),
                article.getTags(),
                article.getAuthor(),
                article.getReadingTimeMinutes(),
                article.getCoverImageUrl(),
                article.getPublishedAt()
        );
    }
}
