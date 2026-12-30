package vn.learnhub.cart.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record StudentCourseId(
        @Column(name = "student_id", nullable = false, updatable = false)
        UUID studentId,

        @Column(name = "course_id", nullable = false, updatable = false)
        String courseId
) implements Serializable {
}
