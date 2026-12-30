package vn.learnhub.support;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Transactional(readOnly = true)
public abstract class ReadService<T, ID> {
    protected final ResourceRepository<T, ID> repository;

    protected ReadService(ResourceRepository<T, ID> repository) {
        this.repository = repository;
    }

    public T get(ID id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bản ghi."));
    }
}
