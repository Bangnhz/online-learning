package vn.learnhub.course.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.course.api.LessonRequest;
import vn.learnhub.course.entity.Lesson;
import vn.learnhub.course.repository.LessonRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class LessonService extends CrudService<Lesson, UUID, LessonRequest> {
    public LessonService(LessonRepository repository) {
        super(repository);
    }

    public PageResult<Lesson> list(UUID sectionId, PageQuery page) {
        Specification<Lesson> filter = Filters.<Lesson>equalTo("sectionId", sectionId);
        return PageResult.from(repository.findAll(filter, page.sortedBy("sectionId", "position")));
    }

    @Override
    protected Lesson newEntity(LessonRequest request) {
        return new Lesson();
    }

    @Override
    protected void apply(Lesson entity, LessonRequest request) {
        if (entity.getSectionId() != null && !entity.getSectionId().equals(request.sectionId())) {
            throw badRequest("Không thể thay đổi sectionId.");
        }
        entity.setSectionId(request.sectionId());
        entity.setTitle(request.title());
        entity.setPosition(request.position());
        entity.setVideoUrl(request.videoUrl());
        entity.setContent(request.content());
        entity.setDurationSeconds(request.durationSeconds());
        entity.setPreview(Boolean.TRUE.equals(request.preview()));
    }
}
