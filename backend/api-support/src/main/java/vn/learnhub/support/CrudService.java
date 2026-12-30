package vn.learnhub.support;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.transaction.annotation.Transactional;

public abstract class CrudService<T, ID, Request> extends ReadService<T, ID> {
    @PersistenceContext
    private EntityManager entityManager;

    protected CrudService(ResourceRepository<T, ID> repository) {
        super(repository);
    }

    protected abstract T newEntity(Request request);

    protected abstract void apply(T entity, Request request);

    @Transactional
    public T create(Request request) {
        T entity = newEntity(request);
        apply(entity, request);
        // POST chỉ thêm mới, kể cả khi client tự đặt ID. save() có thể merge vào hàng cũ.
        entityManager.persist(entity);
        entityManager.flush();
        return entity;
    }

    @Transactional
    public T update(ID id, Request request) {
        T entity = get(id);
        apply(entity, request);
        repository.flush();
        return entity;
    }

    @Transactional
    public void delete(ID id) {
        repository.delete(get(id));
        repository.flush();
    }
}
