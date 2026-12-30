package vn.learnhub.liveclass.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Generated;

import java.time.Instant;

@Entity
@Table(name = "registrations", schema = "lh_live")
public class ClassRegistration {

    @EmbeddedId
    private ClassRegistrationId id;

    @Convert(converter = RegistrationStatusConverter.class)
    @Column(nullable = false)
    private RegistrationStatus status = RegistrationStatus.PENDING;

    @Generated
    @Column(name = "registered_at", nullable = false, insertable = false, updatable = false)
    private Instant registeredAt;

    protected ClassRegistration() {
    }

    public ClassRegistration(ClassRegistrationId id) {
        this.id = id;
    }

    public ClassRegistrationId getId() {
        return id;
    }

    public RegistrationStatus getStatus() {
        return status;
    }

    public void setStatus(RegistrationStatus status) {
        this.status = status;
    }

    public Instant getRegisteredAt() {
        return registeredAt;
    }
}
