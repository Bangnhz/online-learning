package vn.learnhub.payment.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.payment.entity.Payment;
import vn.learnhub.payment.entity.PaymentStatus;
import vn.learnhub.payment.service.PaymentService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Payment> list(
            @RequestParam(required = false) UUID orderId,
            @RequestParam(required = false) PaymentStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(orderId, status, page);
    }

    @GetMapping("/{id}")
    public Payment get(@PathVariable UUID id) {
        return service.get(id);
    }
}
