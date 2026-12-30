package vn.learnhub.auth.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.auth.entity.Account;
import vn.learnhub.auth.entity.AccountStatus;
import vn.learnhub.auth.service.AccountService;
import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/auth/accounts")
public class AccountController extends CrudController<Account, UUID, AccountRequest> {
    private final AccountService service;

    public AccountController(AccountService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Account> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) AccountStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(q, status, page);
    }
}
