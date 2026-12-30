package vn.learnhub.cart.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Generated;

import java.time.Instant;

@Entity
@Table(name = "items", schema = "lh_cart")
public class CartItem {

    @EmbeddedId
    private StudentCourseId id;

    @Generated
    @Column(nullable = false, insertable = false, updatable = false)
    private Long position;

    @Generated
    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private Instant createdAt;

    protected CartItem() {
    }

    public CartItem(StudentCourseId id) {
        this.id = id;
    }

    public StudentCourseId getId() {
        return id;
    }

    public Long getPosition() {
        return position;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
