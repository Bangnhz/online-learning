package vn.learnhub.order.service;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.order.api.CouponRequest;
import vn.learnhub.order.entity.Coupon;
import vn.learnhub.order.repository.CouponRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class CouponService extends CrudService<Coupon, String, CouponRequest> {
    public CouponService(CouponRepository repository) {
        super(repository);
    }

    public PageResult<Coupon> list(String q, Boolean enabled, PageQuery page) {
        Specification<Coupon> filter = Filters.<Coupon>contains("code", q)
                .and(Filters.equalTo("enabled", enabled));
        return PageResult.from(repository.findAll(filter, page.sortedBy("code")));
    }

    @Override
    protected Coupon newEntity(CouponRequest request) {
        return new Coupon(request.code());
    }

    @Override
    protected void apply(Coupon entity, CouponRequest request) {
        if (!entity.getCode().equals(request.code())) {
            throw badRequest("Không thể thay đổi code.");
        }
        if (!request.endsAt().isAfter(request.startsAt())) {
            throw badRequest("Thời gian kết thúc phải sau thời gian bắt đầu.");
        }
        entity.setPercentOff(request.percentOff());
        entity.setStartsAt(request.startsAt());
        entity.setEndsAt(request.endsAt());
        if (request.enabled() != null) entity.setEnabled(request.enabled());
    }
}
