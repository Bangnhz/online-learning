package vn.learnhub.assessment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.assessment.api.AssessmentRequest;
import vn.learnhub.assessment.entity.Assessment;
import vn.learnhub.assessment.entity.AssessmentKind;
import vn.learnhub.assessment.repository.AssessmentRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class AssessmentService extends CrudService<Assessment, UUID, AssessmentRequest> {
    public AssessmentService(AssessmentRepository repository) {
        super(repository);
    }

    public PageResult<Assessment> list(String courseId, AssessmentKind kind, String q, PageQuery page) {
        Specification<Assessment> filter = Filters.<Assessment>equalTo("courseId", courseId)
                .and(Filters.equalTo("kind", kind))
                .and(Filters.contains("title", q));
        return PageResult.from(repository.findAll(filter, page.sortedBy("deadline", "id")));
    }

    @Override
    protected Assessment newEntity(AssessmentRequest request) {
        return new Assessment();
    }

    @Override
    protected void apply(Assessment entity, AssessmentRequest request) {
        if (entity.getCourseId() != null && !entity.getCourseId().equals(request.courseId())) {
            throw badRequest("Không thể thay đổi courseId.");
        }
        entity.setCourseId(request.courseId());
        entity.setKind(request.kind());
        entity.setTitle(request.title());
        entity.setInstructions(request.instructions());
        entity.setDurationMinutes(request.durationMinutes());
        entity.setDeadline(request.deadline());
    }
}
