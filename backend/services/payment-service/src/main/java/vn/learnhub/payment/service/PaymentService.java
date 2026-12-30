package vn.learnhub.payment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.payment.entity.Payment;
import vn.learnhub.payment.entity.PaymentStatus;
import vn.learnhub.payment.repository.PaymentRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class PaymentService extends ReadService<Payment, UUID> {
    public PaymentService(PaymentRepository repository) {
        super(repository);
    }

    public PageResult<Payment> list(UUID orderId, PaymentStatus status, PageQuery page) {
        Specification<Payment> filter = Filters.<Payment>equalTo("orderId", orderId)
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-createdAt", "id")));
    }
}
