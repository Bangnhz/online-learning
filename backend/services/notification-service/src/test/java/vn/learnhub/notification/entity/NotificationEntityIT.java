package vn.learnhub.notification.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class NotificationEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void storesUnreadNotification() {
        Notification notification = new Notification();
        notification.setRecipientId(STUDENT);
        notification.setTitle("Thông báo");
        notification.setBody("Nội dung mẫu");
        em.persistAndFlush(notification);
        em.clear();

        Notification saved = em.find(Notification.class, notification.getId());
        assertThat(saved.getRecipientId()).isEqualTo(STUDENT);
        assertThat(saved.getReadAt()).isNull();
        assertThat(saved.getCreatedAt()).isNotNull();
    }
}
