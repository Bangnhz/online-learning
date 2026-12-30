package vn.learnhub.assessment.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

public record ChoiceRequest(
        @NotNull UUID questionId,
        @NotBlank String label,
        @NotNull Boolean correct
) {}
