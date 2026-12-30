package vn.learnhub.auth.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
public record AccountRoleId(
        @Column(name = "account_id", nullable = false, updatable = false)
        UUID accountId,

        @Convert(converter = RoleConverter.class)
        @Column(nullable = false, updatable = false)
        Role role
) implements Serializable {
}
