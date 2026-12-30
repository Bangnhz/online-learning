package vn.learnhub.course.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.Section;
import vn.learnhub.course.service.SectionService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses/sections")
public class SectionController extends CrudController<Section, UUID, SectionRequest> {
    private final SectionService service;

    public SectionController(SectionService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Section> list(
            @RequestParam(required = false) String courseId,
            @ModelAttribute PageQuery page) {
        return service.list(courseId, page);
    }
}
