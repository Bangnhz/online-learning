package vn.learnhub.assessment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.assessment.api.ChoiceRequest;
import vn.learnhub.assessment.entity.Choice;
import vn.learnhub.assessment.repository.ChoiceRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class ChoiceService extends CrudService<Choice, UUID, ChoiceRequest> {
    public ChoiceService(ChoiceRepository repository) {
        super(repository);
    }

    public PageResult<Choice> list(UUID questionId, PageQuery page) {
        Specification<Choice> filter = Filters.<Choice>equalTo("questionId", questionId);
        return PageResult.from(repository.findAll(filter, page.sortedBy("id")));
    }

    @Override
    protected Choice newEntity(ChoiceRequest request) {
        return new Choice();
    }

    @Override
    protected void apply(Choice entity, ChoiceRequest request) {
        if (entity.getQuestionId() != null && !entity.getQuestionId().equals(request.questionId())) {
            throw badRequest("Không thể thay đổi questionId.");
        }
        entity.setQuestionId(request.questionId());
        entity.setLabel(request.label());
        entity.setCorrect(request.correct());
    }
}
