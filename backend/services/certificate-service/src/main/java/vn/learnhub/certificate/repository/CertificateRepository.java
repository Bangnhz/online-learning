package vn.learnhub.certificate.repository;

import java.util.UUID;

import vn.learnhub.certificate.entity.Certificate;
import vn.learnhub.support.ResourceRepository;

public interface CertificateRepository extends ResourceRepository<Certificate, UUID> {}
