package vn.learnhub.course.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Generated;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "courses", schema = "lh_catalog")
public class Course {

    // Mã do ứng dụng đặt, ví dụ "react" hoặc "spring-boot".
    @Id
    @Column(length = 100, updatable = false)
    private String id;

    // PostgreSQL sinh giá trị khi INSERT, Hibernate đọc lại sau khi ghi.
    @Generated
    @Column(name = "display_order", insertable = false, updatable = false, nullable = false)
    private Integer displayOrder;

    // Hồ sơ giảng viên thuộc user-service, chỉ lưu ID để tham chiếu.
    @Column(name = "instructor_id", nullable = false)
    private UUID instructorId;

    @Column(name = "topic_id", nullable = false)
    private Integer topicId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String description = "";

    @Column(name = "cover_url", nullable = false)
    private String coverUrl;

    @Column(nullable = false)
    private String level;

    @Column(name = "list_price", nullable = false)
    private int listPrice;

    @Column(nullable = false)
    private int price;

    @Column(nullable = false)
    private String badge = "";

    @Convert(converter = CourseStatusConverter.class)
    @Column(nullable = false)
    private CourseStatus status = CourseStatus.DRAFT;

    @Generated
    @Column(name = "created_at", insertable = false, updatable = false, nullable = false)
    private Instant createdAt;

    protected Course() {
        // JPA cần constructor không tham số.
    }

    public Course(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public UUID getInstructorId() {
        return instructorId;
    }

    public void setInstructorId(UUID instructorId) {
        this.instructorId = instructorId;
    }

    public Integer getTopicId() {
        return topicId;
    }

    public void setTopicId(Integer topicId) {
        this.topicId = topicId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCoverUrl() {
        return coverUrl;
    }

    public void setCoverUrl(String coverUrl) {
        this.coverUrl = coverUrl;
    }

    public String getLevel() {
        return level;
    }

    public void setLevel(String level) {
        this.level = level;
    }

    public int getListPrice() {
        return listPrice;
    }

    public void setListPrice(int listPrice) {
        this.listPrice = listPrice;
    }

    public int getPrice() {
        return price;
    }

    public void setPrice(int price) {
        this.price = price;
    }

    public String getBadge() {
        return badge;
    }

    public void setBadge(String badge) {
        this.badge = badge;
    }

    public CourseStatus getStatus() {
        return status;
    }

    public void setStatus(CourseStatus status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
