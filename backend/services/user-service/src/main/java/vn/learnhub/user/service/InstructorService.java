package vn.learnhub.user.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.user.api.InstructorRequest;
import vn.learnhub.user.entity.Instructor;
import vn.learnhub.user.entity.InstructorStatus;
import vn.learnhub.user.repository.InstructorRepository;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class InstructorService extends CrudService<Instructor, UUID, InstructorRequest> {
    public InstructorService(InstructorRepository repository) {
        super(repository);
    }

    public PageResult<Instructor> list(InstructorStatus status, PageQuery page) {
        Specification<Instructor> filter = Filters.<Instructor>equalTo("status", status);
        return PageResult.from(repository.findAll(filter, page.sortedBy("id")));
    }

    @Override
    protected Instructor newEntity(InstructorRequest request) {
        return new Instructor(request.id());
    }

    @Override
    protected void apply(Instructor entity, InstructorRequest request) {
        if (!entity.getId().equals(request.id())) {
            throw badRequest("Không thể thay đổi id.");
        }
        entity.setQualifications(request.qualifications());
        if (request.status() != null) entity.setStatus(request.status());
    }
}
