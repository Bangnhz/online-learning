package vn.learnhub.cart.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import vn.learnhub.cart.entity.StudentCourseId;
import vn.learnhub.cart.entity.WishlistItem;
import vn.learnhub.support.ResourceRepository;

public interface WishlistItemRepository extends ResourceRepository<WishlistItem, StudentCourseId> {
    List<WishlistItem> findByIdStudentIdOrderByPosition(UUID studentId);

    @Modifying
    @Query(value = """
            INSERT INTO lh_cart.wishlist (student_id, course_id)
            VALUES (:studentId, :courseId) ON CONFLICT DO NOTHING
            """, nativeQuery = true)
    void add(UUID studentId, String courseId);
}
