package vn.learnhub.liveclass.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.liveclass.entity.ClassRegistration;
import vn.learnhub.liveclass.entity.ClassRegistrationId;
import vn.learnhub.liveclass.entity.RegistrationStatus;
import vn.learnhub.liveclass.service.ClassRegistrationService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/live-classes/registrations")
public class ClassRegistrationController {
    private final ClassRegistrationService service;

    public ClassRegistrationController(ClassRegistrationService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<ClassRegistration> list(
            @RequestParam(required = false) UUID classId,
            @RequestParam(required = false) UUID studentId,
            @RequestParam(required = false) RegistrationStatus status,
            @ModelAttribute PageQuery page) {
        return service.list(classId, studentId, status, page);
    }

    @GetMapping("/{classId}/{studentId}")
    public ClassRegistration get(@PathVariable UUID classId, @PathVariable UUID studentId) {
        return service.get(new ClassRegistrationId(classId, studentId));
    }
}
