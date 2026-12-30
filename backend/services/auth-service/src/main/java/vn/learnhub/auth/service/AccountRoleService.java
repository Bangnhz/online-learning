package vn.learnhub.auth.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.auth.entity.AccountRole;
import vn.learnhub.auth.entity.AccountRoleId;
import vn.learnhub.auth.entity.Role;
import vn.learnhub.auth.repository.AccountRoleRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class AccountRoleService extends ReadService<AccountRole, AccountRoleId> {
    public AccountRoleService(AccountRoleRepository repository) {
        super(repository);
    }

    public PageResult<AccountRole> list(UUID accountId, Role role, PageQuery page) {
        Specification<AccountRole> filter = Filters.<AccountRole>equalTo("id.accountId", accountId)
                .and(Filters.equalTo("id.role", role));
        return PageResult.from(repository.findAll(filter, page.sortedBy("id.accountId", "id.role")));
    }
}
