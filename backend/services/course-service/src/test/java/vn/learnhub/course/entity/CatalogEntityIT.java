package vn.learnhub.course.entity;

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
class CatalogEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void storesCategoryAndTopicWithIdentityKeys() {
        Category category = new Category();
        category.setName("Danh mục thử");
        em.persistAndFlush(category);
        Topic topic = new Topic();
        topic.setCategoryId(category.getId());
        topic.setName("Chủ đề thử");
        em.persistAndFlush(topic);
        em.clear();

        assertThat(em.find(Topic.class, topic.getId()).getCategoryId()).isEqualTo(category.getId());
        assertThat(em.find(CourseStats.class, "react").getRating()).isEqualByComparingTo("4.90");
    }

    @Test
    void storesLessonContentAndStudentReview() {
        Section section = new Section();
        section.setCourseId("react");
        section.setTitle("Chương 1");
        section.setPosition(1);
        em.persistAndFlush(section);

        Lesson lesson = new Lesson();
        lesson.setSectionId(section.getId());
        lesson.setTitle("Bài 1");
        lesson.setPosition(1);
        lesson.setPreview(true);
        em.persistAndFlush(lesson);

        Material material = new Material();
        material.setLessonId(lesson.getId());
        material.setTitle("Tài liệu");
        material.setFileUrl("/sample.pdf");
        em.persistAndFlush(material);

        ReviewId id = new ReviewId("react", STUDENT);
        Review review = new Review(id);
        review.setRating((short) 5);
        em.persistAndFlush(review);
        em.clear();

        assertThat(em.find(Lesson.class, lesson.getId()).isPreview()).isTrue();
        assertThat(em.find(Material.class, material.getId()).getLessonId()).isEqualTo(lesson.getId());
        assertThat(em.find(Review.class, id).getRating()).isEqualTo((short) 5);
    }
}
