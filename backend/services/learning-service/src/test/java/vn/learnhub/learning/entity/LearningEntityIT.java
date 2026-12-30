package vn.learnhub.learning.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class LearningEntityIT {

    @Autowired
    private TestEntityManager em;

    @Test
    @Sql(statements = """
            INSERT INTO lh_enrollment.enrollments (id, student_id, course_id)
            VALUES ('20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'react');
            INSERT INTO lh_catalog.sections (id, course_id, title, position)
            VALUES ('30000000-0000-4000-8000-000000000001', 'react', 'Test', 1);
            INSERT INTO lh_catalog.lessons (id, section_id, title, position)
            VALUES ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Test', 1);
            """)
    void storesANoteAndUpdatesLastAccessTime() {
        LessonProgressId id = new LessonProgressId(
                UUID.fromString("20000000-0000-4000-8000-000000000001"),
                UUID.fromString("40000000-0000-4000-8000-000000000001"));
        LessonProgress progress = em.persistAndFlush(new LessonProgress(id));
        em.refresh(progress);
        assertThat(progress.getLastAccessedAt()).isNotNull();
        Instant nextVisit = progress.getLastAccessedAt().plusSeconds(60);
        progress.setLastAccessedAt(nextVisit);

        Note note = new Note();
        note.setEnrollmentId(id.enrollmentId());
        note.setLessonId(id.lessonId());
        note.setBody("Ghi chú mẫu");
        em.persistAndFlush(note);
        em.clear();

        assertThat(em.find(Note.class, note.getId()).getBody()).isEqualTo("Ghi chú mẫu");
        assertThat(em.find(LessonProgress.class, id).getLastAccessedAt()).isEqualTo(nextVisit);
    }
}
