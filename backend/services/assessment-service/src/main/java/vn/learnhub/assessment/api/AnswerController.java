package vn.learnhub.assessment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.assessment.entity.Answer;
import vn.learnhub.assessment.entity.AnswerId;
import vn.learnhub.assessment.service.AnswerService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/assessments/answers")
public class AnswerController {
    private final AnswerService service;

    public AnswerController(AnswerService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Answer> list(
            @RequestParam(required = false) UUID submissionId,
            @RequestParam(required = false) UUID questionId,
            @ModelAttribute PageQuery page) {
        return service.list(submissionId, questionId, page);
    }

    @GetMapping("/{submissionId}/{questionId}")
    public Answer get(@PathVariable UUID submissionId, @PathVariable UUID questionId) {
        return service.get(new AnswerId(submissionId, questionId));
    }
}
