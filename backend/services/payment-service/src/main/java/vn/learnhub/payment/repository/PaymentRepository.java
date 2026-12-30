package vn.learnhub.payment.repository;

import java.util.UUID;

import vn.learnhub.payment.entity.Payment;
import vn.learnhub.support.ResourceRepository;

public interface PaymentRepository extends ResourceRepository<Payment, UUID> {}
