package vn.learnhub.learning.api;

import jakarta.validation.constraints.*;

public record LessonProgressRequest(
        @NotNull @PositiveOrZero Integer playbackSeconds,
        @NotNull Boolean completed
) {}
