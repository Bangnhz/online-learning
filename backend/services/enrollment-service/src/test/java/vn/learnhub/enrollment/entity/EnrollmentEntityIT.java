package vn.learnhub.enrollment.entity;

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
class EnrollmentEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void storesEnrollmentWithoutAnOrder() {
        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(STUDENT);
        enrollment.setCourseId("react");
        em.persistAndFlush(enrollment);
        em.clear();

        Enrollment saved = em.find(Enrollment.class, enrollment.getId());
        assertThat(saved.getStatus()).isEqualTo(EnrollmentStatus.PENDING);
        assertThat(saved.getOrderId()).isNull();
        assertThat(saved.getCreatedAt()).isNotNull();
    }
}
