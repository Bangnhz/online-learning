package vn.learnhub.user.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class InstructorStatusConverter implements AttributeConverter<InstructorStatus, String> {

    @Override
    public String convertToDatabaseColumn(InstructorStatus value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public InstructorStatus convertToEntityAttribute(String value) {
        return value == null ? null : InstructorStatus.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
