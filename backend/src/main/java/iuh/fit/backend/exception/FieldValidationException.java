package iuh.fit.backend.exception;

import lombok.Getter;

import java.util.Map;

@Getter
public class FieldValidationException extends RuntimeException {
    private final Map<String, String> fieldErrors;

    public FieldValidationException(Map<String, String> fieldErrors) {
        super("Dữ liệu không hợp lệ");
        this.fieldErrors = fieldErrors;
    }
}
