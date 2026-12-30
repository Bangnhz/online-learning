package vn.learnhub.notification.repository;

import java.util.UUID;

import vn.learnhub.notification.entity.Notification;
import vn.learnhub.support.ResourceRepository;

public interface NotificationRepository extends ResourceRepository<Notification, UUID> {}
