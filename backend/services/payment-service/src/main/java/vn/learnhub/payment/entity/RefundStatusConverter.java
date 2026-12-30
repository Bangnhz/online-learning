package vn.learnhub.payment.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class RefundStatusConverter implements AttributeConverter<RefundStatus, String> {

    @Override
    public String convertToDatabaseColumn(RefundStatus value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public RefundStatus convertToEntityAttribute(String value) {
        return value == null ? null : RefundStatus.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
