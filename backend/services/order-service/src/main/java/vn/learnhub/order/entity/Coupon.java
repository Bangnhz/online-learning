package vn.learnhub.order.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "coupons", schema = "lh_orders")
public class Coupon {

    @Id
    @Column(nullable = false, updatable = false)
    private String code;

    @Column(name = "percent_off", nullable = false)
    private short percentOff;

    @Column(name = "starts_at", nullable = false)
    private Instant startsAt;

    @Column(name = "ends_at", nullable = false)
    private Instant endsAt;

    @Column(nullable = false)
    private boolean enabled = true;

    protected Coupon() {
    }

    public Coupon(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public short getPercentOff() {
        return percentOff;
    }

    public void setPercentOff(short percentOff) {
        this.percentOff = percentOff;
    }

    public Instant getStartsAt() {
        return startsAt;
    }

    public void setStartsAt(Instant startsAt) {
        this.startsAt = startsAt;
    }

    public Instant getEndsAt() {
        return endsAt;
    }

    public void setEndsAt(Instant endsAt) {
        this.endsAt = endsAt;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}
