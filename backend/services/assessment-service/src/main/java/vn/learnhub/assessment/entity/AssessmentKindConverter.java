package vn.learnhub.assessment.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class AssessmentKindConverter implements AttributeConverter<AssessmentKind, String> {

    @Override
    public String convertToDatabaseColumn(AssessmentKind value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public AssessmentKind convertToEntityAttribute(String value) {
        return value == null ? null : AssessmentKind.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
