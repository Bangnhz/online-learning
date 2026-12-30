package vn.learnhub.liveclass.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

@Converter
public class LiveSessionStatusConverter implements AttributeConverter<LiveSessionStatus, String> {

    @Override
    public String convertToDatabaseColumn(LiveSessionStatus value) {
        return value == null ? null : value.name().toLowerCase(Locale.ROOT);
    }

    @Override
    public LiveSessionStatus convertToEntityAttribute(String value) {
        return value == null ? null : LiveSessionStatus.valueOf(value.toUpperCase(Locale.ROOT));
    }
}
