package vn.learnhub.liveclass.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "classes", schema = "lh_live")
public class LiveClass {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(name = "instructor_id", nullable = false)
    private UUID instructorId;

    @Column(name = "course_id")
    private String courseId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private int capacity;

    @Convert(converter = LiveClassStatusConverter.class)
    @Column(nullable = false)
    private LiveClassStatus status = LiveClassStatus.OPEN;

    public UUID getId() {
        return id;
    }

    public UUID getInstructorId() {
        return instructorId;
    }

    public void setInstructorId(UUID instructorId) {
        this.instructorId = instructorId;
    }

    public String getCourseId() {
        return courseId;
    }

    public void setCourseId(String courseId) {
        this.courseId = courseId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public int getCapacity() {
        return capacity;
    }

    public void setCapacity(int capacity) {
        this.capacity = capacity;
    }

    public LiveClassStatus getStatus() {
        return status;
    }

    public void setStatus(LiveClassStatus status) {
        this.status = status;
    }
}
