package vn.learnhub.learning.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.learning.entity.Note;
import vn.learnhub.learning.service.NoteService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/learning/notes")
public class NoteController extends CrudController<Note, UUID, NoteRequest> {
    private final NoteService service;

    public NoteController(NoteService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Note> list(
            @RequestParam(required = false) UUID enrollmentId,
            @RequestParam(required = false) UUID lessonId,
            @ModelAttribute PageQuery page) {
        return service.list(enrollmentId, lessonId, page);
    }
}
