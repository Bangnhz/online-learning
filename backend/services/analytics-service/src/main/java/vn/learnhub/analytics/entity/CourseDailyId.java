package vn.learnhub.analytics.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.time.LocalDate;

@Embeddable
public record CourseDailyId(
        @Column(name = "report_date", nullable = false, updatable = false)
        LocalDate reportDate,

        @Column(name = "course_id", nullable = false, updatable = false)
        String courseId
) implements Serializable {
}
