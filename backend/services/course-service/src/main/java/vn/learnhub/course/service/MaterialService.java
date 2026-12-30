package vn.learnhub.course.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.course.api.MaterialRequest;
import vn.learnhub.course.entity.Material;
import vn.learnhub.course.repository.MaterialRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class MaterialService extends CrudService<Material, UUID, MaterialRequest> {
    public MaterialService(MaterialRepository repository) {
        super(repository);
    }

    public PageResult<Material> list(UUID lessonId, PageQuery page) {
        Specification<Material> filter = Filters.<Material>equalTo("lessonId", lessonId);
        return PageResult.from(repository.findAll(filter, page.sortedBy("id")));
    }

    @Override
    protected Material newEntity(MaterialRequest request) {
        return new Material();
    }

    @Override
    protected void apply(Material entity, MaterialRequest request) {
        if (entity.getLessonId() != null && !entity.getLessonId().equals(request.lessonId())) {
            throw badRequest("Không thể thay đổi lessonId.");
        }
        entity.setLessonId(request.lessonId());
        entity.setTitle(request.title());
        entity.setFileUrl(request.fileUrl());
    }
}
