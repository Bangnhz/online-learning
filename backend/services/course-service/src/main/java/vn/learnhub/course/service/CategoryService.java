package vn.learnhub.course.service;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.course.api.CategoryRequest;
import vn.learnhub.course.entity.Category;
import vn.learnhub.course.repository.CategoryRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class CategoryService extends CrudService<Category, Integer, CategoryRequest> {
    public CategoryService(CategoryRepository repository) {
        super(repository);
    }

    public PageResult<Category> list(String q, PageQuery page) {
        Specification<Category> filter = Filters.<Category>contains("name", q);
        return PageResult.from(repository.findAll(filter, page.sortedBy("name")));
    }

    @Override
    protected Category newEntity(CategoryRequest request) {
        return new Category();
    }

    @Override
    protected void apply(Category entity, CategoryRequest request) {
        entity.setName(request.name());
    }
}
