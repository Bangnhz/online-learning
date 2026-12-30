package vn.learnhub.order.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.order.entity.Order;
import vn.learnhub.order.entity.OrderStatus;
import vn.learnhub.order.repository.OrderRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class OrderService extends ReadService<Order, UUID> {
    public OrderService(OrderRepository repository) {
        super(repository);
    }

    public PageResult<Order> list(UUID studentId, OrderStatus status, PageQuery page) {
        Specification<Order> filter = Filters.<Order>equalTo("studentId", studentId)
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-createdAt", "id")));
    }
}
