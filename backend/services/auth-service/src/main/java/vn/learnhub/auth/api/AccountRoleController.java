package vn.learnhub.auth.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.auth.entity.AccountRole;
import vn.learnhub.auth.entity.AccountRoleId;
import vn.learnhub.auth.entity.Role;
import vn.learnhub.auth.service.AccountRoleService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/auth/roles")
public class AccountRoleController {
    private final AccountRoleService service;

    public AccountRoleController(AccountRoleService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<AccountRole> list(
            @RequestParam(required = false) UUID accountId,
            @RequestParam(required = false) Role role,
            @ModelAttribute PageQuery page) {
        return service.list(accountId, role, page);
    }

    @GetMapping("/{accountId}/{role}")
    public AccountRole get(@PathVariable UUID accountId, @PathVariable Role role) {
        return service.get(new AccountRoleId(accountId, role));
    }
}
