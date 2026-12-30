package vn.learnhub.liveclass.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class RegistrationStatusConverter implements AttributeConverter<RegistrationStatus, String> {

    @Override
    public String convertToDatabaseColumn(RegistrationStatus value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public RegistrationStatus convertToEntityAttribute(String value) {
        return value == null ? null : RegistrationStatus.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
