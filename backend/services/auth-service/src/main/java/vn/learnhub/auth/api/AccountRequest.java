package vn.learnhub.auth.api;

import jakarta.validation.constraints.*;

import vn.learnhub.auth.entity.AccountStatus;

public record AccountRequest(
        @NotBlank @Email @Size(max = 254) String email,
        AccountStatus status
) {}
