package vn.learnhub.order.api;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.order.entity.Coupon;
import vn.learnhub.order.service.CouponService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/orders/coupons")
public class CouponController extends CrudController<Coupon, String, CouponRequest> {
    private final CouponService service;

    public CouponController(CouponService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Coupon> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean enabled,
            @ModelAttribute PageQuery page) {
        return service.list(q, enabled, page);
    }
}
