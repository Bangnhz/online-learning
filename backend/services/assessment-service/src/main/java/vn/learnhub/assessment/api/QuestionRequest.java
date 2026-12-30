package vn.learnhub.assessment.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

public record QuestionRequest(
        @NotNull UUID assessmentId,
        @NotNull @Positive Integer position,
        @NotBlank String prompt
) {}
