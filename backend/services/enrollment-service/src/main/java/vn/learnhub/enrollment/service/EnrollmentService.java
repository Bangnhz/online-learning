package vn.learnhub.enrollment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.enrollment.entity.Enrollment;
import vn.learnhub.enrollment.entity.EnrollmentStatus;
import vn.learnhub.enrollment.repository.EnrollmentRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class EnrollmentService extends ReadService<Enrollment, UUID> {
    public EnrollmentService(EnrollmentRepository repository) {
        super(repository);
    }

    public PageResult<Enrollment> list(UUID studentId, String courseId, EnrollmentStatus status, PageQuery page) {
        Specification<Enrollment> filter = Filters.<Enrollment>equalTo("studentId", studentId)
                .and(Filters.equalTo("courseId", courseId))
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-createdAt", "id")));
    }
}
