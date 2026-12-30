package vn.learnhub.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "instructors", schema = "lh_users")
public class Instructor {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Convert(converter = InstructorStatusConverter.class)
    @Column(nullable = false)
    private InstructorStatus status = InstructorStatus.PENDING;

    private String qualifications;

    protected Instructor() {
    }

    public Instructor(UUID id) {
        this.id = id;
    }

    public UUID getId() {
        return id;
    }

    public InstructorStatus getStatus() {
        return status;
    }

    public void setStatus(InstructorStatus status) {
        this.status = status;
    }

    public String getQualifications() {
        return qualifications;
    }

    public void setQualifications(String qualifications) {
        this.qualifications = qualifications;
    }
}
