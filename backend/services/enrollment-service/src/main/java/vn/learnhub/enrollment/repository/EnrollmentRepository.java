package vn.learnhub.enrollment.repository;

import java.util.UUID;

import vn.learnhub.enrollment.entity.Enrollment;
import vn.learnhub.support.ResourceRepository;

public interface EnrollmentRepository extends ResourceRepository<Enrollment, UUID> {}
