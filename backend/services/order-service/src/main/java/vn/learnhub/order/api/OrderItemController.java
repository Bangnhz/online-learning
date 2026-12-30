package vn.learnhub.order.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.order.entity.OrderItem;
import vn.learnhub.order.entity.OrderItemId;
import vn.learnhub.order.service.OrderItemService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/orders/items")
public class OrderItemController {
    private final OrderItemService service;

    public OrderItemController(OrderItemService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<OrderItem> list(
            @RequestParam(required = false) UUID orderId,
            @RequestParam(required = false) String courseId,
            @ModelAttribute PageQuery page) {
        return service.list(orderId, courseId, page);
    }

    @GetMapping("/{orderId}/{courseId}")
    public OrderItem get(@PathVariable UUID orderId, @PathVariable String courseId) {
        return service.get(new OrderItemId(orderId, courseId));
    }
}
