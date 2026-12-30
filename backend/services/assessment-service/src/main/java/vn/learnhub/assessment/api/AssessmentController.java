package vn.learnhub.assessment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.assessment.entity.Assessment;
import vn.learnhub.assessment.entity.AssessmentKind;
import vn.learnhub.assessment.service.AssessmentService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/assessments")
public class AssessmentController extends CrudController<Assessment, UUID, AssessmentRequest> {
    private final AssessmentService service;

    public AssessmentController(AssessmentService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Assessment> list(
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) AssessmentKind kind,
            @RequestParam(required = false) String q,
            @ModelAttribute PageQuery page) {
        return service.list(courseId, kind, q, page);
    }
}
