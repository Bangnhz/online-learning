package vn.learnhub.course.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

import vn.learnhub.course.entity.CourseStatus;

public record CourseRequest(
        @NotBlank @Pattern(regexp = "[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}") String id,
        @NotNull UUID instructorId,
        @NotNull @Positive Integer topicId,
        @NotBlank String title,
        String description,
        @NotBlank String coverUrl,
        @NotBlank String level,
        @NotNull @PositiveOrZero Integer listPrice,
        @NotNull @PositiveOrZero Integer price,
        String badge,
        CourseStatus status
) {}
