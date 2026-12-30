package vn.learnhub.analytics.api;

import java.time.LocalDate;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.analytics.entity.CourseDaily;
import vn.learnhub.analytics.entity.CourseDailyId;
import vn.learnhub.analytics.service.CourseDailyService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/analytics/daily")
public class CourseDailyController {
    private final CourseDailyService service;

    public CourseDailyController(CourseDailyService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<CourseDaily> list(
            @RequestParam(required = false) LocalDate reportDate,
            @RequestParam(required = false) String courseId,
            @ModelAttribute PageQuery page) {
        return service.list(reportDate, courseId, page);
    }

    @GetMapping("/{reportDate}/{courseId}")
    public CourseDaily get(@PathVariable LocalDate reportDate, @PathVariable String courseId) {
        return service.get(new CourseDailyId(reportDate, courseId));
    }
}
