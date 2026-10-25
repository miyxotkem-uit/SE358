package vn.edu.uit.se358.summercampaign.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.MissingRequestHeaderException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    public record ApiError(
        String error,
        String message,
        int status,
        Instant timestamp,
        Map<String, Object> details
    ) {}

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiError> handleBusinessException(BusinessException ex) {
        ApiError err = new ApiError(
            ex.getErrorCode(),
            ex.getMessage(),
            ex.getHttpStatus().value(),
            Instant.now(),
            ex.getDetails()
        );
        return ResponseEntity.status(ex.getHttpStatus()).body(err);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidationException(MethodArgumentNotValidException ex) {
        Map<String, Object> fieldErrors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(f -> fieldErrors.put(f.getField(), f.getDefaultMessage()));

        ApiError err = new ApiError(
            "VALIDATION_ERROR",
            "Dữ liệu gửi lên không hợp lệ.",
            HttpStatus.BAD_REQUEST.value(),
            Instant.now(),
            fieldErrors
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGenericException(Exception ex) {
        ex.printStackTrace();
        ApiError err = new ApiError(
            "INTERNAL_SERVER_ERROR",
            "Có lỗi hệ thống. Vui lòng thử lại sau.",
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            Instant.now(),
            Map.of()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class,MethodArgumentTypeMismatchException.class,MissingRequestHeaderException.class})
    public ResponseEntity<?> badInput(Exception ex) {
        return ResponseEntity.badRequest().body(Map.of("error","VALIDATION_ERROR","message","Dữ liệu gửi lên không hợp lệ hoặc thiếu trường bắt buộc."));
    }
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> integrity(DataIntegrityViolationException ex) {
        return ResponseEntity.status(409).body(Map.of("error","DATA_CONFLICT","message","Dữ liệu bị trùng hoặc không thỏa ràng buộc. Vui lòng kiểm tra lại."));
    }
}
