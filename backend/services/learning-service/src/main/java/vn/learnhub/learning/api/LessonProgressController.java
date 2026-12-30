package vn.learnhub.learning.api;

import jakarta.validation.Valid;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.learning.entity.LessonProgress;
import vn.learnhub.learning.entity.LessonProgressId;
import vn.learnhub.learning.service.LessonProgressService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/learning/progress")
public class LessonProgressController {
    private final LessonProgressService service;

    public LessonProgressController(LessonProgressService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<LessonProgress> list(
            @RequestParam(required = false) UUID enrollmentId,
            @RequestParam(required = false) UUID lessonId,
            @ModelAttribute PageQuery page) {
        return service.list(enrollmentId, lessonId, page);
    }

    @GetMapping("/{enrollmentId}/{lessonId}")
    public LessonProgress get(@PathVariable UUID enrollmentId, @PathVariable UUID lessonId) {
        return service.get(new LessonProgressId(enrollmentId, lessonId));
    }

    @PutMapping("/{enrollmentId}/{lessonId}")
    public LessonProgress put(@PathVariable UUID enrollmentId, @PathVariable UUID lessonId,
            @Valid @RequestBody LessonProgressRequest request) {
        return service.put(new LessonProgressId(enrollmentId, lessonId), request);
    }

    @DeleteMapping("/{enrollmentId}/{lessonId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID enrollmentId, @PathVariable UUID lessonId) {
        service.delete(new LessonProgressId(enrollmentId, lessonId));
    }
}
