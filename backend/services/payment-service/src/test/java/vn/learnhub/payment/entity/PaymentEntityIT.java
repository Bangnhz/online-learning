package vn.learnhub.payment.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class PaymentEntityIT {

    @Autowired
    private TestEntityManager em;

    @Test
    @Sql(statements = """
            INSERT INTO lh_orders.orders (id, student_id, subtotal)
            VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 500000);
            """)
    void readsPaymentAndRefundStatuses() {
        Payment payment = new Payment();
        payment.setOrderId(UUID.fromString("10000000-0000-4000-8000-000000000001"));
        payment.setProvider("test");
        payment.setAmount(500000);
        payment.setPaidAt(Instant.parse("2026-01-01T00:00:00Z"));
        payment.setStatus(PaymentStatus.SUCCEEDED);
        em.persistAndFlush(payment);

        Refund refund = new Refund();
        refund.setPaymentId(payment.getId());
        refund.setAmount(200000);
        refund.setReason("Test");
        em.persistAndFlush(refund);
        em.clear();

        assertThat(em.find(Payment.class, payment.getId()).getStatus()).isEqualTo(PaymentStatus.SUCCEEDED);
        assertThat(em.find(Refund.class, refund.getId()).getStatus()).isEqualTo(RefundStatus.PENDING);
    }
}
