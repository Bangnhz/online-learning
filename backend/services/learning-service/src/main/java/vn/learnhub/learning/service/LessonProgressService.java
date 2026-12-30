package vn.learnhub.learning.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.learning.api.LessonProgressRequest;
import vn.learnhub.learning.entity.LessonProgress;
import vn.learnhub.learning.entity.LessonProgressId;
import vn.learnhub.learning.repository.LessonProgressRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class LessonProgressService extends ReadService<LessonProgress, LessonProgressId> {
    public LessonProgressService(LessonProgressRepository repository) {
        super(repository);
    }

    public PageResult<LessonProgress> list(UUID enrollmentId, UUID lessonId, PageQuery page) {
        Specification<LessonProgress> filter = Filters.<LessonProgress>equalTo("id.enrollmentId", enrollmentId)
                .and(Filters.equalTo("id.lessonId", lessonId));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-lastAccessedAt", "id.enrollmentId", "id.lessonId")));
    }

    @Transactional
    public LessonProgress put(LessonProgressId id, LessonProgressRequest request) {
        LessonProgress entity = repository.findById(id).orElseGet(() -> new LessonProgress(id));
        entity.setPlaybackSeconds(request.playbackSeconds());
        entity.setLastAccessedAt(Instant.now());
        if (!request.completed()) {
            entity.setCompletedAt(null);
        } else if (entity.getCompletedAt() == null) {
            entity.setCompletedAt(entity.getLastAccessedAt());
        }
        return repository.saveAndFlush(entity);
    }

    @Transactional
    public void delete(LessonProgressId id) {
        repository.deleteById(id);
    }
}
