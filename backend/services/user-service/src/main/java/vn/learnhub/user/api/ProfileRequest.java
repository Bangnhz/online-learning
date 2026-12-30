package vn.learnhub.user.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

public record ProfileRequest(
        @NotNull UUID id,
        @NotBlank String fullName,
        String avatarUrl,
        String headline,
        String bio
) {}
