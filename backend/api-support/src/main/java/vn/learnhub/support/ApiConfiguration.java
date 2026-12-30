package vn.learnhub.support;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.MapperFeature;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Profile;

@AutoConfiguration
@Profile("postgres")
@Import(ApiErrors.class)
public class ApiConfiguration {
    @Bean
    Jackson2ObjectMapperBuilderCustomizer requestJson() {
        return builder -> builder.featuresToEnable(
                DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES,
                DeserializationFeature.FAIL_ON_NUMBERS_FOR_ENUMS,
                MapperFeature.ACCEPT_CASE_INSENSITIVE_ENUMS
        ).featuresToDisable(DeserializationFeature.ACCEPT_FLOAT_AS_INT);
    }
}
