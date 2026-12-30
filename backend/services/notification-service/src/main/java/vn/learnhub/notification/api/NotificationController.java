package vn.learnhub.notification.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.notification.entity.Notification;
import vn.learnhub.notification.service.NotificationService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/notifications")
public class NotificationController extends CrudController<Notification, UUID, NotificationRequest> {
    private final NotificationService service;

    public NotificationController(NotificationService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Notification> list(
            @RequestParam(required = false) UUID recipientId,
            @ModelAttribute PageQuery page) {
        return service.list(recipientId, page);
    }

    @PutMapping("/{id}/read")
    public Notification setRead(@PathVariable UUID id, @RequestParam boolean read) {
        return service.setRead(id, read);
    }
}
