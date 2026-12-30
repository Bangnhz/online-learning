package vn.learnhub.course.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

public record LessonRequest(
        @NotNull UUID sectionId,
        @NotBlank String title,
        @NotNull @Positive Integer position,
        String videoUrl,
        String content,
        @PositiveOrZero Integer durationSeconds,
        Boolean preview
) {}
