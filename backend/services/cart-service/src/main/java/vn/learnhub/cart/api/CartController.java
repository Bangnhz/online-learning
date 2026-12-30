package vn.learnhub.cart.api;

import java.util.List;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.cart.service.CartService;

@RestController
@Profile("postgres")
@RequestMapping("/api")
public class CartController {
    private final CartService service;

    public CartController(CartService service) {
        this.service = service;
    }

    @GetMapping("/cart")
    public List<String> cart(@RequestParam UUID studentId) {
        return service.cart(studentId);
    }

    @GetMapping("/wishlist")
    public List<String> wishlist(@RequestParam UUID studentId) {
        return service.wishlist(studentId);
    }

    @PutMapping("/cart/{courseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addToCart(@RequestParam UUID studentId, @PathVariable String courseId) {
        service.addToCart(studentId, courseId);
    }

    @PutMapping("/wishlist/{courseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addToWishlist(@RequestParam UUID studentId, @PathVariable String courseId) {
        service.addToWishlist(studentId, courseId);
    }

    @DeleteMapping("/cart/{courseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFromCart(@RequestParam UUID studentId, @PathVariable String courseId) {
        service.removeFromCart(studentId, courseId);
    }

    @DeleteMapping("/wishlist/{courseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFromWishlist(@RequestParam UUID studentId, @PathVariable String courseId) {
        service.removeFromWishlist(studentId, courseId);
    }
}
