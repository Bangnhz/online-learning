package vn.learnhub.assessment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.assessment.entity.Choice;
import vn.learnhub.assessment.service.ChoiceService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/assessments/choices")
public class ChoiceController extends CrudController<Choice, UUID, ChoiceRequest> {
    private final ChoiceService service;

    public ChoiceController(ChoiceService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Choice> list(
            @RequestParam(required = false) UUID questionId,
            @ModelAttribute PageQuery page) {
        return service.list(questionId, page);
    }
}
