package vn.learnhub.course.repository;

import java.util.UUID;

import vn.learnhub.course.entity.Lesson;
import vn.learnhub.support.ResourceRepository;

public interface LessonRepository extends ResourceRepository<Lesson, UUID> {}
