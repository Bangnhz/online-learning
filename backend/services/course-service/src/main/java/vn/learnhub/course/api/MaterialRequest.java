package vn.learnhub.course.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

public record MaterialRequest(
        @NotNull UUID lessonId,
        @NotBlank String title,
        @NotBlank String fileUrl
) {}
