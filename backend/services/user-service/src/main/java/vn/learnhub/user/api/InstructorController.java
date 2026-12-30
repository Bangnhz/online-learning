package vn.learnhub.user.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.user.entity.Instructor;
import vn.learnhub.user.entity.InstructorStatus;
import vn.learnhub.user.service.InstructorService;

@RestController
@Profile("postgres")
@RequestMapping("/api/users/instructors")
public class InstructorController extends CrudController<Instructor, UUID, InstructorRequest> {
    private final InstructorService service;

    public InstructorController(InstructorService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Instructor> list(
            @RequestParam(required = false) InstructorStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(status, page);
    }
}
