package vn.learnhub.course.service;

import java.util.Set;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.course.api.CourseRequest;
import vn.learnhub.course.entity.Course;
import vn.learnhub.course.entity.CourseStatus;
import vn.learnhub.course.repository.CourseRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class CourseService extends CrudService<Course, String, CourseRequest> {
    public CourseService(CourseRepository repository) {
        super(repository);
    }

    public PageResult<Course> list(String q, Integer topicId, UUID instructorId, CourseStatus status, PageQuery page) {
        Specification<Course> filter = Filters.<Course>contains("title", q)
                .and(Filters.equalTo("topicId", topicId))
                .and(Filters.equalTo("instructorId", instructorId))
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("displayOrder")));
    }

    @Override
    protected Course newEntity(CourseRequest request) {
        return new Course(request.id());
    }

    @Override
    protected void apply(Course entity, CourseRequest request) {
        if (!entity.getId().equals(request.id())) {
            throw badRequest("Không thể thay đổi id.");
        }
        if (Set.of("categories", "topics", "stats", "sections", "lessons", "materials", "reviews").contains(request.id())) {
            throw badRequest("Mã khóa học trùng với đường dẫn quản lý.");
        }
        if (request.price() > request.listPrice()) {
            throw badRequest("Giá bán không được cao hơn giá niêm yết.");
        }
        entity.setInstructorId(request.instructorId());
        entity.setTopicId(request.topicId());
        entity.setTitle(request.title());
        entity.setDescription(request.description() == null ? "" : request.description());
        entity.setCoverUrl(request.coverUrl());
        entity.setLevel(request.level());
        entity.setListPrice(request.listPrice());
        entity.setPrice(request.price());
        entity.setBadge(request.badge() == null ? "" : request.badge());
        if (request.status() != null) entity.setStatus(request.status());
    }
}
