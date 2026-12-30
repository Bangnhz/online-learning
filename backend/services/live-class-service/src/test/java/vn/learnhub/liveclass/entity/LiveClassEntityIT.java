package vn.learnhub.liveclass.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class LiveClassEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void storesClassSessionAndRegistration() {
        UUID instructor = (UUID) em.getEntityManager()
                .createNativeQuery("SELECT instructor_id FROM lh_catalog.courses WHERE id = 'react'")
                .getSingleResult();
        LiveClass liveClass = new LiveClass();
        liveClass.setInstructorId(instructor);
        liveClass.setTitle("React");
        liveClass.setCapacity(12);
        em.persistAndFlush(liveClass);

        LiveSession session = new LiveSession();
        session.setClassId(liveClass.getId());
        session.setStartsAt(Instant.parse("2026-01-01T10:00:00Z"));
        session.setEndsAt(session.getStartsAt().plusSeconds(3600));
        em.persistAndFlush(session);

        ClassRegistrationId id = new ClassRegistrationId(liveClass.getId(), STUDENT);
        em.persistAndFlush(new ClassRegistration(id));
        em.clear();

        assertThat(em.find(LiveClass.class, liveClass.getId()).getStatus()).isEqualTo(LiveClassStatus.OPEN);
        assertThat(em.find(LiveSession.class, session.getId()).getStatus()).isEqualTo(LiveSessionStatus.SCHEDULED);
        assertThat(em.find(ClassRegistration.class, id).getRegisteredAt()).isNotNull();
    }
}
