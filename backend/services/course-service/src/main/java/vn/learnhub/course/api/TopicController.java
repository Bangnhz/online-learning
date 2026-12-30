package vn.learnhub.course.api;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.Topic;
import vn.learnhub.course.service.TopicService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses/topics")
public class TopicController extends CrudController<Topic, Integer, TopicRequest> {
    private final TopicService service;

    public TopicController(TopicService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Topic> list(
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) String q,
            @ModelAttribute PageQuery page) {
        return service.list(categoryId, q, page);
    }
}
