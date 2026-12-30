package vn.learnhub.learning.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record LessonProgressId(
        @Column(name = "enrollment_id", nullable = false, updatable = false)
        UUID enrollmentId,

        @Column(name = "lesson_id", nullable = false, updatable = false)
        UUID lessonId
) implements Serializable {
}
