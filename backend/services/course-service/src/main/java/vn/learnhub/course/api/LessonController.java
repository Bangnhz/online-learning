package vn.learnhub.course.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.Lesson;
import vn.learnhub.course.service.LessonService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses/lessons")
public class LessonController extends CrudController<Lesson, UUID, LessonRequest> {
    private final LessonService service;

    public LessonController(LessonService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Lesson> list(
            @RequestParam(required = false) UUID sectionId,
            @ModelAttribute PageQuery page) {
        return service.list(sectionId, page);
    }
}
