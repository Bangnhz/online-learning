package vn.learnhub.assessment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.assessment.api.QuestionRequest;
import vn.learnhub.assessment.entity.Question;
import vn.learnhub.assessment.repository.QuestionRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class QuestionService extends CrudService<Question, UUID, QuestionRequest> {
    public QuestionService(QuestionRepository repository) {
        super(repository);
    }

    public PageResult<Question> list(UUID assessmentId, PageQuery page) {
        Specification<Question> filter = Filters.<Question>equalTo("assessmentId", assessmentId);
        return PageResult.from(repository.findAll(filter, page.sortedBy("assessmentId", "position")));
    }

    @Override
    protected Question newEntity(QuestionRequest request) {
        return new Question();
    }

    @Override
    protected void apply(Question entity, QuestionRequest request) {
        if (entity.getAssessmentId() != null && !entity.getAssessmentId().equals(request.assessmentId())) {
            throw badRequest("Không thể thay đổi assessmentId.");
        }
        entity.setAssessmentId(request.assessmentId());
        entity.setPosition(request.position());
        entity.setPrompt(request.prompt());
    }
}
