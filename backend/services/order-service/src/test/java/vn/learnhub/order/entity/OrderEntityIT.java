package vn.learnhub.order.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class OrderEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void readsTotalGeneratedOnInsertAndUpdate() {
        Coupon coupon = new Coupon("TEST10");
        coupon.setPercentOff((short) 10);
        coupon.setStartsAt(Instant.parse("2026-01-01T00:00:00Z"));
        coupon.setEndsAt(Instant.parse("2027-01-01T00:00:00Z"));
        em.persistAndFlush(coupon);

        Order order = new Order();
        order.setStudentId(STUDENT);
        order.setSubtotal(500000);
        em.persistAndFlush(order);
        assertThat(order.getTotal()).isEqualTo(500000L);

        order.setCouponCode(coupon.getCode());
        order.setDiscount(50000);
        em.flush();
        assertThat(order.getTotal()).isEqualTo(450000L);

        OrderItemId id = new OrderItemId(order.getId(), "react");
        OrderItem item = new OrderItem(id);
        item.setCourseTitle("React");
        item.setUnitPrice(500000);
        em.persistAndFlush(item);
        em.clear();

        assertThat(em.find(Order.class, order.getId()).getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(em.find(OrderItem.class, id).getUnitPrice()).isEqualTo(500000);
    }
}
