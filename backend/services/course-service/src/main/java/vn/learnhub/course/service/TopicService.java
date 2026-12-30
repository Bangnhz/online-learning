package vn.learnhub.course.service;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.course.api.TopicRequest;
import vn.learnhub.course.entity.Topic;
import vn.learnhub.course.repository.TopicRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class TopicService extends CrudService<Topic, Integer, TopicRequest> {
    public TopicService(TopicRepository repository) {
        super(repository);
    }

    public PageResult<Topic> list(Integer categoryId, String q, PageQuery page) {
        Specification<Topic> filter = Filters.<Topic>equalTo("categoryId", categoryId)
                .and(Filters.contains("name", q));
        return PageResult.from(repository.findAll(filter, page.sortedBy("categoryId", "name")));
    }

    @Override
    protected Topic newEntity(TopicRequest request) {
        return new Topic();
    }

    @Override
    protected void apply(Topic entity, TopicRequest request) {
        entity.setCategoryId(request.categoryId());
        entity.setName(request.name());
    }
}
