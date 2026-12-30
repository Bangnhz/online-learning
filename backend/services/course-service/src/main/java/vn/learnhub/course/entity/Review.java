package vn.learnhub.course.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Generated;

import java.time.Instant;

@Entity
@Table(name = "reviews", schema = "lh_catalog")
public class Review {

    @EmbeddedId
    private ReviewId id;

    @Column(nullable = false)
    private short rating;

    private String body;

    @Column(name = "instructor_reply")
    private String instructorReply;

    @Generated
    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private Instant createdAt;

    protected Review() {
    }

    public Review(ReviewId id) {
        this.id = id;
    }

    public ReviewId getId() {
        return id;
    }

    public short getRating() {
        return rating;
    }

    public void setRating(short rating) {
        this.rating = rating;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public String getInstructorReply() {
        return instructorReply;
    }

    public void setInstructorReply(String instructorReply) {
        this.instructorReply = instructorReply;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
