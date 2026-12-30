package vn.learnhub.payment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.payment.entity.Refund;
import vn.learnhub.payment.entity.RefundStatus;
import vn.learnhub.payment.service.RefundService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/payments/refunds")
public class RefundController {
    private final RefundService service;

    public RefundController(RefundService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Refund> list(
            @RequestParam(required = false) UUID paymentId,
            @RequestParam(required = false) RefundStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(paymentId, status, page);
    }

    @GetMapping("/{id}")
    public Refund get(@PathVariable UUID id) {
        return service.get(id);
    }
}
