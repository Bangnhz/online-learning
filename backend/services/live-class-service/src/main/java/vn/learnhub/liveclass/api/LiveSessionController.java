package vn.learnhub.liveclass.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.liveclass.entity.LiveSession;
import vn.learnhub.liveclass.entity.LiveSessionStatus;
import vn.learnhub.liveclass.service.LiveSessionService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/live-classes/sessions")
public class LiveSessionController extends CrudController<LiveSession, UUID, LiveSessionRequest> {
    private final LiveSessionService service;

    public LiveSessionController(LiveSessionService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<LiveSession> list(
            @RequestParam(required = false) UUID classId,
            @RequestParam(required = false) LiveSessionStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(classId, status, page);
    }
}
