package vn.learnhub.order.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record OrderItemId(
        @Column(name = "order_id", nullable = false, updatable = false)
        UUID orderId,

        @Column(name = "course_id", nullable = false, updatable = false)
        String courseId
) implements Serializable {
}
