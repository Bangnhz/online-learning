package vn.learnhub.auth.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class AccountStatusConverter implements AttributeConverter<AccountStatus, String> {

    @Override
    public String convertToDatabaseColumn(AccountStatus value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public AccountStatus convertToEntityAttribute(String value) {
        return value == null ? null : AccountStatus.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
