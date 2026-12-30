package vn.learnhub.certificate.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.learnhub.certificate.entity.Certificate;
import vn.learnhub.certificate.repository.CertificateRepository;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;
import vn.learnhub.support.ReadService;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class CertificateService extends ReadService<Certificate, UUID> {
    public CertificateService(CertificateRepository repository) {
        super(repository);
    }

    public PageResult<Certificate> list(UUID enrollmentId, String code, PageQuery page) {
        Specification<Certificate> filter = Filters.<Certificate>equalTo("enrollmentId", enrollmentId)
                .and(Filters.equalTo("code", code));
        return PageResult.from(repository.findAll(filter, page.sortedBy("-issuedAt", "id")));
    }
}
