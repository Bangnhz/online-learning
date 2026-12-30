package vn.learnhub.user.entity;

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
class UserEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void usesProfileIdForAnInstructor() {
        Profile profile = em.find(Profile.class, STUDENT);
        assertThat(profile.getFullName()).isNotBlank();
        Instructor instructor = new Instructor(profile.getId());
        instructor.setStatus(InstructorStatus.APPROVED);
        em.persistAndFlush(instructor);
        em.clear();

        assertThat(em.find(Instructor.class, STUDENT).getStatus()).isEqualTo(InstructorStatus.APPROVED);
    }
}
