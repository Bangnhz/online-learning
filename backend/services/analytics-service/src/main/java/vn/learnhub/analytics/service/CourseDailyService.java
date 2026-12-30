package vn.learnhub.analytics.service;

import java.time.LocalDate;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.analytics.entity.CourseDaily;
import vn.learnhub.analytics.entity.CourseDailyId;
import vn.learnhub.analytics.repository.CourseDailyRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class CourseDailyService extends ReadService<CourseDaily, CourseDailyId> {
    public CourseDailyService(CourseDailyRepository repository) {
        super(repository);
    }

    public PageResult<CourseDaily> list(LocalDate reportDate, String courseId, PageQuery page) {
        Specification<CourseDaily> filter = Filters.<CourseDaily>equalTo("id.reportDate", reportDate)
                .and(Filters.equalTo("id.courseId", courseId));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-id.reportDate", "id.courseId")));
    }
}
