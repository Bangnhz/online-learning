package vn.learnhub.certificate.api;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

import vn.learnhub.certificate.entity.Certificate;
import vn.learnhub.certificate.service.CertificateService;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@RestController
@Profile("postgres")
@RequestMapping("/api/certificates")
public class CertificateController {
    private final CertificateService service;

    public CertificateController(CertificateService service) {
        this.service = service;
    }

    @GetMapping
    public PageResult<Certificate> list(
            @RequestParam(required = false) UUID enrollmentId,
            @RequestParam(required = false) String code,
            @ModelAttribute PageQuery page) {
        return service.list(enrollmentId, code, page);
    }

    @GetMapping("/{id}")
    public Certificate get(@PathVariable UUID id) {
        return service.get(id);
    }
}
