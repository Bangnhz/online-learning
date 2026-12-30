package vn.learnhub.order.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.order.entity.Order;
import vn.learnhub.order.entity.OrderStatus;
import vn.learnhub.order.service.OrderService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Order> list(
            @RequestParam(required = false) UUID studentId,
            @RequestParam(required = false) OrderStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(studentId, status, page);
    }

    @GetMapping("/{id}")
    public Order get(@PathVariable UUID id) {
        return service.get(id);
    }
}
