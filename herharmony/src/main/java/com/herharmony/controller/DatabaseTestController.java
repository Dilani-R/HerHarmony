package com.herharmony.controller;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.bson.Document;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class DatabaseTestController {

    private final MongoTemplate mongoTemplate;

    public DatabaseTestController(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping("/api/db-check")
    public ResponseEntity<Map<String, String>> checkDatabase() {
        try {
            mongoTemplate.getDb().runCommand(new Document("ping", 1));

            return ResponseEntity.ok(Map.of(
                    "database", "MongoDB Atlas",
                    "status", "connected",
                    "message", "Successfully connected to HerHarmony database!"
            ));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of(
                            "database", "MongoDB Atlas",
                            "status", "disconnected",
                            "message", "Connection failed. Check your configuration and terminal logs."
                    ));
        }
    }
}