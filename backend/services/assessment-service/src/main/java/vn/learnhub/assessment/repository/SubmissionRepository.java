package vn.learnhub.assessment.repository;

import java.util.UUID;

import vn.learnhub.assessment.entity.Submission;
import vn.learnhub.support.ResourceRepository;

public interface SubmissionRepository extends ResourceRepository<Submission, UUID> {}
