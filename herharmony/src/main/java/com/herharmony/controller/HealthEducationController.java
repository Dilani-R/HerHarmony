
package com.herharmony.controller;

import com.herharmony.dto.BookmarkResponse;
import com.herharmony.dto.HealthArticleResponse;
import com.herharmony.service.HealthEducationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/education")
public class HealthEducationController {

    private final HealthEducationService service;

    public HealthEducationController(
            HealthEducationService service) {
        this.service = service;
    }

    // Get all published articles
    @GetMapping("/articles")
    public ResponseEntity<List<HealthArticleResponse>> getAllArticles() {
        return ResponseEntity.ok(service.getAllArticles());
    }

    // Get all available article categories
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(service.getCategories());
    }

    // Get articles by category
    @GetMapping("/categories/{category}")
    public ResponseEntity<List<HealthArticleResponse>> getByCategory(
            @PathVariable String category) {

        return ResponseEntity.ok(service.getByCategory(category));
    }

    // Search published articles
    @GetMapping("/articles/search")
    public ResponseEntity<List<HealthArticleResponse>> search(
            @RequestParam("q") String query) {

        return ResponseEntity.ok(service.search(query));
    }

    // Get one article by slug
    @GetMapping("/articles/{slug}")
    public ResponseEntity<HealthArticleResponse> getBySlug(
            @PathVariable String slug) {

        return ResponseEntity.ok(service.getBySlug(slug));
    }

    // Add an article to personal bookmarks
    @PostMapping("/bookmarks/{articleId}")
    public ResponseEntity<BookmarkResponse> addBookmark(
            @PathVariable String articleId,
            Authentication authentication) {

        BookmarkResponse response = service.addBookmark(
                authentication.getName(), articleId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // Get the authenticated user's bookmarks
    @GetMapping("/bookmarks")
    public ResponseEntity<List<BookmarkResponse>> getBookmarks(
            Authentication authentication) {

        return ResponseEntity.ok(
                service.getBookmarks(authentication.getName()));
    }

    // Remove a personal bookmark
    @DeleteMapping("/bookmarks/{articleId}")
    public ResponseEntity<Map<String, String>> removeBookmark(
            @PathVariable String articleId,
            Authentication authentication) {

        service.removeBookmark(
                authentication.getName(), articleId);

        return ResponseEntity.ok(
                Map.of("message", "Bookmark removed successfully."));
    }
}
