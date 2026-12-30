package vn.learnhub.assessment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.assessment.entity.Submission;
import vn.learnhub.assessment.repository.SubmissionRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class SubmissionService extends ReadService<Submission, UUID> {
    public SubmissionService(SubmissionRepository repository) {
        super(repository);
    }

    public PageResult<Submission> list(UUID assessmentId, UUID studentId, PageQuery page) {
        Specification<Submission> filter = Filters.<Submission>equalTo("assessmentId", assessmentId)
                .and(Filters.equalTo("studentId", studentId));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-submittedAt", "id")));
    }
}
