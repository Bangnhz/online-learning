package vn.learnhub.analytics.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "course_daily", schema = "lh_analytics")
public class CourseDaily {

    @EmbeddedId
    private CourseDailyId id;

    @Column(name = "gross_vnd", nullable = false)
    private long grossVnd;

    @Column(name = "refunded_vnd", nullable = false)
    private long refundedVnd;

    @Column(name = "new_students", nullable = false)
    private int newStudents;

    @Column(name = "completed_students", nullable = false)
    private int completedStudents;

    @Column(name = "average_score_percent", precision = 5, scale = 2)
    private BigDecimal averageScorePercent;

    protected CourseDaily() {
    }

    public CourseDaily(CourseDailyId id) {
        this.id = id;
    }

    public CourseDailyId getId() {
        return id;
    }

    public long getGrossVnd() {
        return grossVnd;
    }

    public void setGrossVnd(long grossVnd) {
        this.grossVnd = grossVnd;
    }

    public long getRefundedVnd() {
        return refundedVnd;
    }

    public void setRefundedVnd(long refundedVnd) {
        this.refundedVnd = refundedVnd;
    }

    public int getNewStudents() {
        return newStudents;
    }

    public void setNewStudents(int newStudents) {
        this.newStudents = newStudents;
    }

    public int getCompletedStudents() {
        return completedStudents;
    }

    public void setCompletedStudents(int completedStudents) {
        this.completedStudents = completedStudents;
    }

    public BigDecimal getAverageScorePercent() {
        return averageScorePercent;
    }

    public void setAverageScorePercent(BigDecimal averageScorePercent) {
        this.averageScorePercent = averageScorePercent;
    }
}
