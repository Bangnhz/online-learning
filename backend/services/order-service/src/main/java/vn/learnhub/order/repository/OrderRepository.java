package vn.learnhub.order.repository;

import java.util.UUID;

import vn.learnhub.order.entity.Order;
import vn.learnhub.support.ResourceRepository;

public interface OrderRepository extends ResourceRepository<Order, UUID> {}
