package vn.learnhub.auth.entity;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "account_roles", schema = "lh_auth")
public class AccountRole {

    @EmbeddedId
    private AccountRoleId id;

    protected AccountRole() {
    }

    public AccountRole(AccountRoleId id) {
        this.id = id;
    }

    public AccountRoleId getId() {
        return id;
    }
}
