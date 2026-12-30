package vn.learnhub.course.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.course.api.SectionRequest;
import vn.learnhub.course.entity.Section;
import vn.learnhub.course.repository.SectionRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class SectionService extends CrudService<Section, UUID, SectionRequest> {
    public SectionService(SectionRepository repository) {
        super(repository);
    }

    public PageResult<Section> list(String courseId, PageQuery page) {
        Specification<Section> filter = Filters.<Section>equalTo("courseId", courseId);
        return PageResult.from(repository.findAll(filter, page.sortedBy("courseId", "position")));
    }

    @Override
    protected Section newEntity(SectionRequest request) {
        return new Section();
    }

    @Override
    protected void apply(Section entity, SectionRequest request) {
        if (entity.getCourseId() != null && !entity.getCourseId().equals(request.courseId())) {
            throw badRequest("Không thể thay đổi courseId.");
        }
        entity.setCourseId(request.courseId());
        entity.setTitle(request.title());
        entity.setPosition(request.position());
    }
}
