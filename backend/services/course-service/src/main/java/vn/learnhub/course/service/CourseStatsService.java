package vn.learnhub.course.service;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.course.entity.CourseStats;
import vn.learnhub.course.repository.CourseStatsRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class CourseStatsService extends ReadService<CourseStats, String> {
    public CourseStatsService(CourseStatsRepository repository) {
        super(repository);
    }

    public PageResult<CourseStats> list(String courseId, PageQuery page) {
        Specification<CourseStats> filter = Filters.<CourseStats>equalTo("courseId", courseId);
        return PageResult.from(repository.findAll(filter, page.sortedBy("courseId")));
    }
}
