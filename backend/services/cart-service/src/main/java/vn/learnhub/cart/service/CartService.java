package vn.learnhub.cart.service;

import java.util.List;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.cart.entity.StudentCourseId;
import vn.learnhub.cart.repository.CartItemRepository;
import vn.learnhub.cart.repository.WishlistItemRepository;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class CartService {
    private final CartItemRepository cart;
    private final WishlistItemRepository wishlist;

    public CartService(CartItemRepository cart, WishlistItemRepository wishlist) {
        this.cart = cart;
        this.wishlist = wishlist;
    }

    public List<String> cart(UUID studentId) {
        return cart.findByIdStudentIdOrderByPosition(studentId).stream()
                .map(item -> item.getId().courseId()).toList();
    }

    public List<String> wishlist(UUID studentId) {
        return wishlist.findByIdStudentIdOrderByPosition(studentId).stream()
                .map(item -> item.getId().courseId()).toList();
    }

    @Transactional
    public void addToCart(UUID studentId, String courseId) {
        cart.add(studentId, courseId);
    }

    @Transactional
    public void addToWishlist(UUID studentId, String courseId) {
        wishlist.add(studentId, courseId);
    }

    @Transactional
    public void removeFromCart(UUID studentId, String courseId) {
        cart.deleteById(new StudentCourseId(studentId, courseId));
    }

    @Transactional
    public void removeFromWishlist(UUID studentId, String courseId) {
        wishlist.deleteById(new StudentCourseId(studentId, courseId));
    }
}
