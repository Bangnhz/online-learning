package vn.learnhub.payment.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.payment.entity.Refund;
import vn.learnhub.payment.entity.RefundStatus;
import vn.learnhub.payment.repository.RefundRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class RefundService extends ReadService<Refund, UUID> {
    public RefundService(RefundRepository repository) {
        super(repository);
    }

    public PageResult<Refund> list(UUID paymentId, RefundStatus status, PageQuery page) {
        Specification<Refund> filter = Filters.<Refund>equalTo("paymentId", paymentId)
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-createdAt", "id")));
    }
}
