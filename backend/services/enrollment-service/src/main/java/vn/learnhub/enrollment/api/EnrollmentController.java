package vn.learnhub.enrollment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.enrollment.entity.Enrollment;
import vn.learnhub.enrollment.entity.EnrollmentStatus;
import vn.learnhub.enrollment.service.EnrollmentService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/enrollments")
public class EnrollmentController {
    private final EnrollmentService service;

    public EnrollmentController(EnrollmentService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Enrollment> list(
            @RequestParam(required = false) UUID studentId,
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) EnrollmentStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(studentId, courseId, status, page);
    }

    @GetMapping("/{id}")
    public Enrollment get(@PathVariable UUID id) {
        return service.get(id);
    }
}
