package vn.learnhub.liveclass.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.liveclass.entity.LiveClass;
import vn.learnhub.liveclass.entity.LiveClassStatus;
import vn.learnhub.liveclass.service.LiveClassService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/live-classes")
public class LiveClassController extends CrudController<LiveClass, UUID, LiveClassRequest> {
    private final LiveClassService service;

    public LiveClassController(LiveClassService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<LiveClass> list(
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) UUID instructorId,
            @RequestParam(required = false) LiveClassStatus status,
            @RequestParam(required = false) String q,
            @ModelAttribute PageQuery page) {
        return service.list(courseId, instructorId, status, q, page);
    }
}
