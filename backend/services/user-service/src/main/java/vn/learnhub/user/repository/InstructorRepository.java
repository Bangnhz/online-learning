package vn.learnhub.user.repository;

import java.util.UUID;

import vn.learnhub.support.ResourceRepository;
import vn.learnhub.user.entity.Instructor;

public interface InstructorRepository extends ResourceRepository<Instructor, UUID> {}
