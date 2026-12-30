package vn.learnhub.course.api;

import jakarta.validation.constraints.*;

public record TopicRequest(
        @NotNull @Positive Integer categoryId,
        @NotBlank String name
) {}
