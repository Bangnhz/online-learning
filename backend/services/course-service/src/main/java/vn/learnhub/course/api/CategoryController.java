package vn.learnhub.course.api;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.Category;
import vn.learnhub.course.service.CategoryService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses/categories")
public class CategoryController extends CrudController<Category, Integer, CategoryRequest> {
    private final CategoryService service;

    public CategoryController(CategoryService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Category> list(
            @RequestParam(required = false) String q,
            @ModelAttribute PageQuery page) {
        return service.list(q, page);
    }
}
