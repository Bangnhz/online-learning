package vn.learnhub.user.repository;

import java.util.UUID;

import vn.learnhub.support.ResourceRepository;
import vn.learnhub.user.entity.Profile;

public interface ProfileRepository extends ResourceRepository<Profile, UUID> {}
