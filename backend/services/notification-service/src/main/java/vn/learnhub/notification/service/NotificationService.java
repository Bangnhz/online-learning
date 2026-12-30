package vn.learnhub.notification.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.notification.api.NotificationRequest;
import vn.learnhub.notification.entity.Notification;
import vn.learnhub.notification.repository.NotificationRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class NotificationService extends CrudService<Notification, UUID, NotificationRequest> {
    public NotificationService(NotificationRepository repository) {
        super(repository);
    }

    public PageResult<Notification> list(UUID recipientId, PageQuery page) {
        Specification<Notification> filter = Filters.<Notification>equalTo("recipientId", recipientId);
        return PageResult.from(repository.findAll(filter, page.sortedBy("-createdAt", "id")));
    }

    @Override
    protected Notification newEntity(NotificationRequest request) {
        return new Notification();
    }

    @Override
    protected void apply(Notification entity, NotificationRequest request) {
        if (entity.getRecipientId() != null && !entity.getRecipientId().equals(request.recipientId())) {
            throw badRequest("Không thể thay đổi recipientId.");
        }
        entity.setRecipientId(request.recipientId());
        entity.setTitle(request.title());
        entity.setBody(request.body());
        entity.setActionUrl(request.actionUrl());
    }

    @Transactional
    public Notification setRead(UUID id, boolean read) {
        Notification notification = get(id);
        if (!read) notification.setReadAt(null);
        else if (notification.getReadAt() == null) notification.setReadAt(Instant.now());
        return notification;
    }
}
