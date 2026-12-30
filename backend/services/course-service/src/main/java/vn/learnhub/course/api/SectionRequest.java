package vn.learnhub.course.api;

import jakarta.validation.constraints.*;

public record SectionRequest(
        @NotBlank String courseId,
        @NotBlank String title,
        @NotNull @Positive Integer position
) {}
