package vn.learnhub.analytics.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class AnalyticsEntityIT {

    @Autowired
    private TestEntityManager em;

    @Test
    void preservesLargeAmountsAndDecimalScores() {
        CourseDailyId id = new CourseDailyId(LocalDate.of(2026, 1, 1), "react");
        CourseDaily report = new CourseDaily(id);
        report.setGrossVnd(3_000_000_000L);
        report.setAverageScorePercent(new BigDecimal("97.25"));
        em.persistAndFlush(report);
        em.clear();

        CourseDaily saved = em.find(CourseDaily.class, id);
        assertThat(saved.getGrossVnd()).isEqualTo(3_000_000_000L);
        assertThat(saved.getAverageScorePercent()).isEqualByComparingTo("97.25");
    }
}
