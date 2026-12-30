package vn.learnhub.notification.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

public record NotificationRequest(
        @NotNull UUID recipientId,
        @NotBlank String title,
        @NotBlank String body,
        String actionUrl
) {}
