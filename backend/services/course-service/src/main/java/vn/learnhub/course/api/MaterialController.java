package vn.learnhub.course.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.Material;
import vn.learnhub.course.service.MaterialService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses/materials")
public class MaterialController extends CrudController<Material, UUID, MaterialRequest> {
    private final MaterialService service;

    public MaterialController(MaterialService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Material> list(
            @RequestParam(required = false) UUID lessonId,
            @ModelAttribute PageQuery page) {
        return service.list(lessonId, page);
    }
}
