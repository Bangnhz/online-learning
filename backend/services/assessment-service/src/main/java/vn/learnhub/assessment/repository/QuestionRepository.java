package vn.learnhub.assessment.repository;

import java.util.UUID;

import vn.learnhub.assessment.entity.Question;
import vn.learnhub.support.ResourceRepository;

public interface QuestionRepository extends ResourceRepository<Question, UUID> {}
