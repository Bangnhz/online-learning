package vn.learnhub.enrollment.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class EnrollmentStatusConverter implements AttributeConverter<EnrollmentStatus, String> {

    @Override
    public String convertToDatabaseColumn(EnrollmentStatus value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public EnrollmentStatus convertToEntityAttribute(String value) {
        return value == null ? null : EnrollmentStatus.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
