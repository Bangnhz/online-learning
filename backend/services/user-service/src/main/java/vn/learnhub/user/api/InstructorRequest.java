package vn.learnhub.user.api;

import jakarta.validation.constraints.*;

import java.util.UUID;

import vn.learnhub.user.entity.InstructorStatus;

public record InstructorRequest(
        @NotNull UUID id,
        String qualifications,
        InstructorStatus status
) {}
