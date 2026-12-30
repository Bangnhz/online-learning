package vn.learnhub.liveclass.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.liveclass.api.LiveClassRequest;
import vn.learnhub.liveclass.entity.LiveClass;
import vn.learnhub.liveclass.entity.LiveClassStatus;
import vn.learnhub.liveclass.repository.LiveClassRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class LiveClassService extends CrudService<LiveClass, UUID, LiveClassRequest> {
    public LiveClassService(LiveClassRepository repository) {
        super(repository);
    }

    public PageResult<LiveClass> list(String courseId, UUID instructorId, LiveClassStatus status, String q, PageQuery page) {
        Specification<LiveClass> filter = Filters.<LiveClass>equalTo("courseId", courseId)
                .and(Filters.equalTo("instructorId", instructorId))
                .and(Filters.equalTo("status", status))
                .and(Filters.contains("title", q));
        return PageResult.from(repository.findAll(filter, page.sortedBy("title", "id")));
    }

    @Override
    protected LiveClass newEntity(LiveClassRequest request) {
        return new LiveClass();
    }

    @Override
    protected void apply(LiveClass entity, LiveClassRequest request) {
        entity.setInstructorId(request.instructorId());
        entity.setCourseId(request.courseId());
        entity.setTitle(request.title());
        entity.setCapacity(request.capacity());
        if (request.status() != null) entity.setStatus(request.status());
    }
}
