package vn.learnhub.course.api;

import jakarta.validation.constraints.*;

public record CategoryRequest(
        @NotBlank String name
) {}
