package vn.learnhub.learning.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.learning.api.NoteRequest;
import vn.learnhub.learning.entity.Note;
import vn.learnhub.learning.repository.NoteRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class NoteService extends CrudService<Note, UUID, NoteRequest> {
    public NoteService(NoteRepository repository) {
        super(repository);
    }

    public PageResult<Note> list(UUID enrollmentId, UUID lessonId, PageQuery page) {
        Specification<Note> filter = Filters.<Note>equalTo("enrollmentId", enrollmentId)
                .and(Filters.equalTo("lessonId", lessonId));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-createdAt", "id")));
    }

    @Override
    protected Note newEntity(NoteRequest request) {
        return new Note();
    }

    @Override
    protected void apply(Note entity, NoteRequest request) {
        if (entity.getEnrollmentId() != null && !entity.getEnrollmentId().equals(request.enrollmentId())) {
            throw badRequest("Không thể thay đổi enrollmentId.");
        }
        if (entity.getLessonId() != null && !entity.getLessonId().equals(request.lessonId())) {
            throw badRequest("Không thể thay đổi lessonId.");
        }
        entity.setEnrollmentId(request.enrollmentId());
        entity.setLessonId(request.lessonId());
        entity.setPlaybackSeconds(request.playbackSeconds());
        entity.setBody(request.body());
    }
}
