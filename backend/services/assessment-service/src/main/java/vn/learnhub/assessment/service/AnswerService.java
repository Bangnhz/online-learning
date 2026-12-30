package vn.learnhub.assessment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.assessment.entity.Answer;
import vn.learnhub.assessment.entity.AnswerId;
import vn.learnhub.assessment.repository.AnswerRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class AnswerService extends ReadService<Answer, AnswerId> {
    public AnswerService(AnswerRepository repository) {
        super(repository);
    }

    public PageResult<Answer> list(UUID submissionId, UUID questionId, PageQuery page) {
        Specification<Answer> filter = Filters.<Answer>equalTo("id.submissionId", submissionId)
                .and(Filters.equalTo("id.questionId", questionId));
        return PageResult.from(repository.findAll(filter, page.sortedBy("id.submissionId", "id.questionId")));
    }
}
