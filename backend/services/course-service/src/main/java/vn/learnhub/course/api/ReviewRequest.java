package vn.learnhub.course.api;

import jakarta.validation.constraints.*;

public record ReviewRequest(
        @NotNull @Min(1) @Max(5) Short rating,
        String body,
        String instructorReply
) {}
