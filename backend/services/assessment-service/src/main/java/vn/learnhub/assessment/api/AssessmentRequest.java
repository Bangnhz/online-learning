package vn.learnhub.assessment.api;

import jakarta.validation.constraints.*;

import java.time.Instant;

import vn.learnhub.assessment.entity.AssessmentKind;

public record AssessmentRequest(
        @NotBlank String courseId,
        @NotNull AssessmentKind kind,
        @NotBlank String title,
        String instructions,
        @Positive Integer durationMinutes,
        Instant deadline
) {}
