package vn.learnhub.course.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.Course;
import vn.learnhub.course.entity.CourseStatus;
import vn.learnhub.course.service.CourseService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses")
public class CourseController extends CrudController<Course, String, CourseRequest> {
    private final CourseService service;

    public CourseController(CourseService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Course> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Integer topicId,
            @RequestParam(required = false) UUID instructorId,
            @RequestParam(required = false) CourseStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(q, topicId, instructorId, status, page);
    }
}
