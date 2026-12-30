package vn.learnhub.liveclass.api;

import jakarta.validation.constraints.*;

import java.time.Instant;
import java.util.UUID;

import vn.learnhub.liveclass.entity.LiveSessionStatus;

public record LiveSessionRequest(
        @NotNull UUID classId,
        @NotNull Instant startsAt,
        @NotNull Instant endsAt,
        String meetingUrl,
        LiveSessionStatus status
) {}
