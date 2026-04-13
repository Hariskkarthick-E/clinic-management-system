package com.clinic.service;

import com.clinic.dto.NotificationResponse;
import com.clinic.entity.Notification;
import com.clinic.entity.NotificationType;
import com.clinic.repository.NotificationRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@org.springframework.transaction.annotation.Transactional
public class NotificationService {

    private final NotificationRepository repo;
    private final ObjectMapper objectMapper;

    public NotificationService(NotificationRepository repo, ObjectMapper objectMapper) {
        this.repo = repo;
        this.objectMapper = objectMapper;
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<NotificationResponse> listForUser(Long userId) {
        if (userId == null) userId = 1L;
        return repo.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public long unreadCount(Long userId) {
        if (userId == null) userId = 1L;
        return repo.countByUserIdAndIsReadFalse(userId);
    }

    public NotificationResponse create(Long userId, String type, String title, String message, Object meta) {
        String metaJson = null;
        if (meta != null) {
            try {
                metaJson = objectMapper.writeValueAsString(meta);
            } catch (JsonProcessingException ignored) {}
        }

        Notification n = Notification.builder()
                .userId(userId)
                .type(NotificationType.valueOf(type))
                .title(title)
                .message(message)
                .isRead(false)
                .meta(metaJson)
                .build();
        n = repo.save(n);
        return toResponse(n);
    }

    public void markAllRead(Long userId) {
        List<Notification> unread = repo.findByUserIdAndIsReadFalse(userId);
        for (Notification n : unread) {
            n.setRead(true);
        }
        repo.saveAll(unread);
    }

    private NotificationResponse toResponse(Notification n) {
        if (n == null) return null;
        NotificationResponse r = new NotificationResponse();
        r.setId(n.getId() != null ? String.valueOf(n.getId()) : "0");
        r.setTitle(n.getTitle() != null ? n.getTitle() : "");
        r.setMessage(n.getMessage() != null ? n.getMessage() : "");
        r.setRead(n.isRead());
        r.setCreatedAt(n.getCreatedAt());
        return r;
    }
}
