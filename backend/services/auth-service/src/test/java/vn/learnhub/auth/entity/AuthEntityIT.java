package vn.learnhub.auth.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class AuthEntityIT {

    @Autowired
    private TestEntityManager em;

    @Test
    void storesRoleAsPartOfAccountKey() {
        Account account = new Account();
        account.setEmail("new-student@example.test");
        em.persistAndFlush(account);
        assertThat(account.getCreatedAt()).isNotNull();

        AccountRoleId id = new AccountRoleId(account.getId(), Role.STUDENT);
        em.persistAndFlush(new AccountRole(id));
        em.clear();

        assertThat(em.find(Account.class, account.getId()).getStatus()).isEqualTo(AccountStatus.ACTIVE);
        assertThat(em.find(AccountRole.class, id).getId()).isEqualTo(id);
    }
}
