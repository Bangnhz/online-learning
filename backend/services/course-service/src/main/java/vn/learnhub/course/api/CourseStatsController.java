package vn.learnhub.course.api;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.CourseStats;
import vn.learnhub.course.service.CourseStatsService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses/stats")
public class CourseStatsController {
    private final CourseStatsService service;

    public CourseStatsController(CourseStatsService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<CourseStats> list(
            @RequestParam(required = false) String courseId,
            @ModelAttribute PageQuery page) {
        return service.list(courseId, page);
    }

    @GetMapping("/{id}")
    public CourseStats get(@PathVariable String id) {
        return service.get(id);
    }
}
