package vn.learnhub.certificate.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class CertificateEntityIT {

    @Autowired
    private TestEntityManager em;

    @Test
    @Sql(statements = """
            INSERT INTO lh_enrollment.enrollments (id, student_id, course_id, status)
            VALUES ('20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'react', 'completed');
            """)
    void readsGeneratedIssueTime() {
        Certificate certificate = new Certificate();
        certificate.setEnrollmentId(UUID.fromString("20000000-0000-4000-8000-000000000001"));
        certificate.setCode("DEMO-001");
        em.persistAndFlush(certificate);
        em.clear();

        Certificate saved = em.find(Certificate.class, certificate.getId());
        assertThat(saved.getIssuedAt()).isNotNull();
        assertThat(saved.getRevokedAt()).isNull();
    }
}
