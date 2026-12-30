package vn.learnhub.liveclass.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class LiveClassStatusConverter implements AttributeConverter<LiveClassStatus, String> {

    @Override
    public String convertToDatabaseColumn(LiveClassStatus value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public LiveClassStatus convertToEntityAttribute(String value) {
        return value == null ? null : LiveClassStatus.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
