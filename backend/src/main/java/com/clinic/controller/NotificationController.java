package com.clinic.controller;

import com.clinic.dto.CreateNotificationRequest;
import com.clinic.dto.NotificationResponse;
import com.clinic.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.clinic.entity.User;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> list(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(service.listForUser(user.getId()));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Long> unreadCount(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(service.unreadCount(user.getId()));
    }

    @PostMapping
    public ResponseEntity<NotificationResponse> create(@Valid @RequestBody CreateNotificationRequest req) {
        Long userId = Long.valueOf(req.getUserId());
        return ResponseEntity.ok(service.create(userId, req.getType(), req.getTitle(), req.getMessage(), req.getMeta()));
    }

    @PutMapping("/mark-read")
    public ResponseEntity<Void> markRead(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        service.markAllRead(user.getId());
        return ResponseEntity.ok().build();
    }
}
