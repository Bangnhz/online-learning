package vn.learnhub.order.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "order_items", schema = "lh_orders")
public class OrderItem {

    @EmbeddedId
    private OrderItemId id;

    @Column(name = "course_title", nullable = false)
    private String courseTitle;

    @Column(name = "unit_price", nullable = false)
    private int unitPrice;

    protected OrderItem() {
    }

    public OrderItem(OrderItemId id) {
        this.id = id;
    }

    public OrderItemId getId() {
        return id;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public int getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(int unitPrice) {
        this.unitPrice = unitPrice;
    }
}
