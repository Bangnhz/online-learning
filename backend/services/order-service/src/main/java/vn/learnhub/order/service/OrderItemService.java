package vn.learnhub.order.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.order.entity.OrderItem;
import vn.learnhub.order.entity.OrderItemId;
import vn.learnhub.order.repository.OrderItemRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class OrderItemService extends ReadService<OrderItem, OrderItemId> {
    public OrderItemService(OrderItemRepository repository) {
        super(repository);
    }

    public PageResult<OrderItem> list(UUID orderId, String courseId, PageQuery page) {
        Specification<OrderItem> filter = Filters.<OrderItem>equalTo("id.orderId", orderId)
                .and(Filters.equalTo("id.courseId", courseId));
        return PageResult.from(repository.findAll(filter, page.sortedBy("id.orderId", "id.courseId")));
    }
}
