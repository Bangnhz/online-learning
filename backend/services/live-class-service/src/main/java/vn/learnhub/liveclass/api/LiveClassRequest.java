package vn.learnhub.liveclass.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

import vn.learnhub.liveclass.entity.LiveClassStatus;

public record LiveClassRequest(
        @NotNull UUID instructorId,
        String courseId,
        @NotBlank String title,
        @NotNull @Positive Integer capacity,
        LiveClassStatus status
) {}
