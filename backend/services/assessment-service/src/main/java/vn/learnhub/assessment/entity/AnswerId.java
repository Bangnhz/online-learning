package vn.learnhub.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record AnswerId(
        @Column(name = "submission_id", nullable = false, updatable = false)
        UUID submissionId,

        @Column(name = "question_id", nullable = false, updatable = false)
        UUID questionId
) implements Serializable {
}
