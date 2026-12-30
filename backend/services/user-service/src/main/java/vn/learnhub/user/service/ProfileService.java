package vn.learnhub.user.service;

import java.util.UUID;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.user.api.ProfileRequest;
import vn.learnhub.user.entity.Profile;
import vn.learnhub.user.repository.ProfileRepository;

@Service
@org.springframework.context.annotation.Profile("postgres")
@Transactional(readOnly = true)
public class ProfileService extends CrudService<Profile, UUID, ProfileRequest> {
    public ProfileService(ProfileRepository repository) {
        super(repository);
    }

    public PageResult<Profile> list(String q, PageQuery page) {
        Specification<Profile> filter = Filters.<Profile>contains("fullName", q);
        return PageResult.from(repository.findAll(filter, page.sortedBy("fullName", "id")));
    }

    @Override
    protected Profile newEntity(ProfileRequest request) {
        return new Profile(request.id());
    }

    @Override
    protected void apply(Profile entity, ProfileRequest request) {
        if (!entity.getId().equals(request.id())) {
            throw badRequest("Không thể thay đổi id.");
        }
        entity.setFullName(request.fullName());
        entity.setAvatarUrl(request.avatarUrl());
        entity.setHeadline(request.headline());
        entity.setBio(request.bio());
    }
}
