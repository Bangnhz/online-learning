package vn.learnhub.assessment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.assessment.entity.Question;
import vn.learnhub.assessment.service.QuestionService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/assessments/questions")
public class QuestionController extends CrudController<Question, UUID, QuestionRequest> {
    private final QuestionService service;

    public QuestionController(QuestionService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Question> list(
            @RequestParam(required = false) UUID assessmentId,
            @ModelAttribute PageQuery page) {
        return service.list(assessmentId, page);
    }
}
