package vn.learnhub.course.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.course.api.ReviewRequest;
import vn.learnhub.course.entity.Review;
import vn.learnhub.course.entity.ReviewId;
import vn.learnhub.course.repository.ReviewRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class ReviewService extends ReadService<Review, ReviewId> {
    public ReviewService(ReviewRepository repository) {
        super(repository);
    }

    public PageResult<Review> list(String courseId, UUID studentId, PageQuery page) {
        Specification<Review> filter = Filters.<Review>equalTo("id.courseId", courseId)
                .and(Filters.equalTo("id.studentId", studentId));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-createdAt", "id.courseId", "id.studentId")));
    }

    @Transactional
    public Review put(ReviewId id, ReviewRequest request) {
        Review entity = repository.findById(id).orElseGet(() -> new Review(id));
        entity.setRating(request.rating());
        entity.setBody(request.body());
        entity.setInstructorReply(request.instructorReply());
        return repository.saveAndFlush(entity);
    }

    @Transactional
    public void delete(ReviewId id) {
        repository.deleteById(id);
    }
}
