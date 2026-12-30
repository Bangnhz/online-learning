package vn.learnhub.learning.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

public record NoteRequest(
        @NotNull UUID enrollmentId,
        @NotNull UUID lessonId,
        @NotNull @PositiveOrZero Integer playbackSeconds,
        @NotBlank String body
) {}
