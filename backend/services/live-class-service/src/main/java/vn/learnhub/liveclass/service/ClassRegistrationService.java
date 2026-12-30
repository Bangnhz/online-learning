package vn.learnhub.liveclass.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.liveclass.entity.ClassRegistration;
import vn.learnhub.liveclass.entity.ClassRegistrationId;
import vn.learnhub.liveclass.entity.RegistrationStatus;
import vn.learnhub.liveclass.repository.ClassRegistrationRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class ClassRegistrationService extends ReadService<ClassRegistration, ClassRegistrationId> {
    public ClassRegistrationService(ClassRegistrationRepository repository) {
        super(repository);
    }

    public PageResult<ClassRegistration> list(UUID classId, UUID studentId, RegistrationStatus status, PageQuery page) {
        Specification<ClassRegistration> filter = Filters.<ClassRegistration>equalTo("id.classId", classId)
                .and(Filters.equalTo("id.studentId", studentId))
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-registeredAt", "id.classId", "id.studentId")));
    }
}
