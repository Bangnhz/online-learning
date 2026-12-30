package vn.learnhub.liveclass.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record ClassRegistrationId(
        @Column(name = "class_id", nullable = false, updatable = false)
        UUID classId,

        @Column(name = "student_id", nullable = false, updatable = false)
        UUID studentId
) implements Serializable {
}
