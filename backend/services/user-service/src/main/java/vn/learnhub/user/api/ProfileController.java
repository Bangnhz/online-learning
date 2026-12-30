package vn.learnhub.user.api;

import java.util.UUID;

import org.springframework.web.bind.annotation.*;

import vn.learnhub.support.CrudController;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.user.entity.Profile;
import vn.learnhub.user.service.ProfileService;

@RestController
@org.springframework.context.annotation.Profile("postgres")
@RequestMapping("/api/users")
public class ProfileController extends CrudController<Profile, UUID, ProfileRequest> {
    private final ProfileService service;

    public ProfileController(ProfileService service) {
        super(service);
        this.service = service;
    }

    @GetMapping
    public PageResult<Profile> list(
            @RequestParam(required = false) String q,
            @ModelAttribute PageQuery page) {
        return service.list(q, page);
    }
}
