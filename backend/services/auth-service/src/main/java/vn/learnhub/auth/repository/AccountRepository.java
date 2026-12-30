package vn.learnhub.auth.repository;

import java.util.UUID;

import vn.learnhub.auth.entity.Account;
import vn.learnhub.support.ResourceRepository;

public interface AccountRepository extends ResourceRepository<Account, UUID> {}
