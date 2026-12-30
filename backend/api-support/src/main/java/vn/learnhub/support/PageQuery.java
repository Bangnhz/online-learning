package vn.learnhub.support;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public record PageQuery(Integer page, Integer size) {
    public PageRequest sortedBy(String... fields) {
        int index = page == null ? 0 : page;
        int limit = size == null ? 20 : size;
        if (index < 0 || limit < 1 || limit > 100 || (long) index * limit > Integer.MAX_VALUE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trang bắt đầu từ 0 và size từ 1 đến 100.");
        }
        Sort sort = Sort.unsorted();
        for (String field : fields) {
            sort = sort.and(field.startsWith("-")
                    ? Sort.by(field.substring(1)).descending() : Sort.by(field));
        }
        return PageRequest.of(index, limit, sort);
    }
}
