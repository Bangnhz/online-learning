package vn.learnhub.auth.service;

import java.util.Locale;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.auth.api.AccountRequest;
import vn.learnhub.auth.entity.Account;
import vn.learnhub.auth.entity.AccountStatus;
import vn.learnhub.auth.repository.AccountRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class AccountService extends CrudService<Account, UUID, AccountRequest> {
    public AccountService(AccountRepository repository) {
        super(repository);
    }

    public PageResult<Account> list(String q, AccountStatus status, PageQuery page) {
        Specification<Account> filter = Filters.<Account>contains("email", q)
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("email")));
    }

    @Override
    protected Account newEntity(AccountRequest request) {
        return new Account();
    }

    @Override
    protected void apply(Account entity, AccountRequest request) {
        entity.setEmail(request.email().strip().toLowerCase(Locale.ROOT));
        if (request.status() != null) entity.setStatus(request.status());
    }
}
