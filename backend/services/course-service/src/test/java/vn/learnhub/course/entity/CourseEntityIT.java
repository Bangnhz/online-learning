package vn.learnhub.course.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

// Chạy bằng npm run test:jpa với migration và dữ liệu mẫu trong bộ nhớ.
@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class CourseEntityIT {

    @Autowired
    private TestEntityManager entityManager;

    @Test
    void readsPublishedCourse() {
        Course course = entityManager.find(Course.class, "react");

        assertThat(course).isNotNull();
        assertThat(course.getTitle()).contains("ReactJS");
        assertThat(course.getStatus()).isEqualTo(CourseStatus.PUBLISHED);
        assertThat(course.getInstructorId()).isNotNull();
        assertThat(course.getTopicId()).isPositive();
        assertThat(course.getPrice()).isEqualTo(499000);
        assertThat(course.getListPrice()).isEqualTo(1299000);
        assertThat(course.getCoverUrl()).isEqualTo("/images/react.webp");
    }

    @Test
    void insertsDraftAndReadsDatabaseGeneratedFields() {
        Course sample = entityManager.find(Course.class, "react");
        Course draft = new Course("jpa-example");
        draft.setInstructorId(sample.getInstructorId());
        draft.setTopicId(sample.getTopicId());
        draft.setTitle("Khóa học thử");
        draft.setLevel("Cơ bản");
        draft.setCoverUrl("/images/react.webp");
        draft.setListPrice(300000);
        draft.setPrice(250000);

        entityManager.persistAndFlush(draft);
        assertThat(draft.getDisplayOrder()).isPositive();
        assertThat(draft.getCreatedAt()).isNotNull();

        entityManager.clear();
        Course saved = entityManager.find(Course.class, draft.getId());
        assertThat(saved.getStatus()).isEqualTo(CourseStatus.DRAFT);
        assertThat(saved.getTitle()).isEqualTo("Khóa học thử");
        assertThat(saved.getPrice()).isEqualTo(250000);
        assertThat(saved.getDescription()).isEmpty();
        assertThat(saved.getBadge()).isEmpty();
        assertThat(saved.getCreatedAt()).isEqualTo(draft.getCreatedAt());
        assertThat(saved.getDisplayOrder()).isEqualTo(draft.getDisplayOrder());
    }
}
