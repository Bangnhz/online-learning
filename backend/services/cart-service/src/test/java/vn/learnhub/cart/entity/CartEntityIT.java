package vn.learnhub.cart.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class CartEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void storesIndependentListsForTheSameStudentAndCourse() {
        StudentCourseId id = new StudentCourseId(STUDENT, "react");
        CartItem item = em.persistAndFlush(new CartItem(id));
        WishlistItem wish = em.persistAndFlush(new WishlistItem(id));
        assertThat(item.getPosition()).isPositive();
        assertThat(wish.getPosition()).isPositive();
        em.clear();

        assertThat(em.find(CartItem.class, id).getCreatedAt()).isNotNull();
        assertThat(em.find(WishlistItem.class, id).getCreatedAt()).isNotNull();
    }
}
