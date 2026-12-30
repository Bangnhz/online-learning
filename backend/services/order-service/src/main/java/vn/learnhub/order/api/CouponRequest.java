package vn.learnhub.order.api;

import jakarta.validation.constraints.*;

import java.time.Instant;

public record CouponRequest(
        @NotBlank @Pattern(regexp = "[A-Z0-9_-]+") String code,
        @NotNull @Min(1) @Max(100) Short percentOff,
        @NotNull Instant startsAt,
        @NotNull Instant endsAt,
        Boolean enabled
) {}
