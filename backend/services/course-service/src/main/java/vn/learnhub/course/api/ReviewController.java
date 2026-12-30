package vn.learnhub.course.api;

import jakarta.validation.Valid;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.course.entity.Review;
import vn.learnhub.course.entity.ReviewId;
import vn.learnhub.course.service.ReviewService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/courses/reviews")
public class ReviewController {
    private final ReviewService service;

    public ReviewController(ReviewService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Review> list(
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) UUID studentId,
            @ModelAttribute PageQuery page) {
        return service.list(courseId, studentId, page);
    }

    @GetMapping("/{courseId}/{studentId}")
    public Review get(@PathVariable String courseId, @PathVariable UUID studentId) {
        return service.get(new ReviewId(courseId, studentId));
    }

    @PutMapping("/{courseId}/{studentId}")
    public Review put(@PathVariable String courseId, @PathVariable UUID studentId,
            @Valid @RequestBody ReviewRequest request) {
        return service.put(new ReviewId(courseId, studentId), request);
    }

    @DeleteMapping("/{courseId}/{studentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String courseId, @PathVariable UUID studentId) {
        service.delete(new ReviewId(courseId, studentId));
    }
}
