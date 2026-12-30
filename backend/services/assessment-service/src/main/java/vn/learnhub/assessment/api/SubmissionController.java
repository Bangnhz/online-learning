package vn.learnhub.assessment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.assessment.entity.Submission;
import vn.learnhub.assessment.service.SubmissionService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/assessments/submissions")
public class SubmissionController {
    private final SubmissionService service;

    public SubmissionController(SubmissionService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Submission> list(
            @RequestParam(required = false) UUID assessmentId,
            @RequestParam(required = false) UUID studentId,
            @ModelAttribute PageQuery page) {
        return service.list(assessmentId, studentId, page);
    }

    @GetMapping("/{id}")
    public Submission get(@PathVariable UUID id) {
        return service.get(id);
    }
}
