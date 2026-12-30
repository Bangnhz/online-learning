package vn.learnhub.course.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record ReviewId(
        @Column(name = "course_id", nullable = false, updatable = false)
        String courseId,

        @Column(name = "student_id", nullable = false, updatable = false)
        UUID studentId
) implements Serializable {
}
