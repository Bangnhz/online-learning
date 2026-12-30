package vn.learnhub.support;

import jakarta.persistence.criteria.Path;
import org.springframework.data.jpa.domain.Specification;

import java.util.Locale;

public final class Filters {
    private Filters() {}

    // Tên trường chỉ do service chọn. Hỗ trợ cả khóa ghép, ví dụ id.studentId.
    public static <T> Specification<T> equalTo(String field, Object value) {
        return (root, query, cb) -> {
            if (value == null) return null;
            Path<?> path = root;
            for (String part : field.split("\\.")) path = path.get(part);
            return cb.equal(path, value);
        };
    }

    public static <T> Specification<T> contains(String field, String value) {
        return (root, query, cb) -> {
            if (value == null || value.isBlank()) return null;
            String text = value.strip().toLowerCase(Locale.ROOT)
                    .replace("!", "!!").replace("%", "!%").replace("_", "!_");
            return cb.like(cb.lower(root.get(field)), "%" + text + "%", '!');
        };
    }
}
