package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.security.AccessService;
import vn.edu.uit.se358.summercampaign.service.ParticipationService;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class ParticipationController {
    private final ParticipationService participationService;
    private final AccessService accessService;

    public ParticipationController(ParticipationService participationService, AccessService accessService) {
        this.participationService = participationService;
        this.accessService = accessService;
    }

    private UUID resolveUserId(String headerUserId) {
        var jwtUser = accessService.optionalUserId();
        if (jwtUser.isPresent()) {
            return jwtUser.get();
        }
        if (headerUserId != null && !headerUserId.isBlank()) {
            try {
                return UUID.fromString(headerUserId);
            } catch (Exception ignored) {}
        }
        return accessService.userId();
    }

    /**
     * F04 / HM6 / AC01 -> AC07: Đăng ký nhận chỗ với Idempotency-Key.
     */
    @PostMapping("/registrations")
    public ResponseEntity<?> register(
        @RequestHeader(value = "Idempotency-Key", required = true) String idempotencyKey,
        @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
        @RequestBody Map<String, Object> body
    ) {
        UUID userId = resolveUserId(headerUserId);
        Object cIdObj = body.get("campaignId");
        Object sIdObj = body.get("shiftId");
        if (cIdObj == null || sIdObj == null) {
            throw new BusinessException("VALIDATION_ERROR", "campaignId và shiftId là bắt buộc.", HttpStatus.BAD_REQUEST);
        }
        UUID campaignId;
        UUID shiftId;
        try {
            campaignId = UUID.fromString(cIdObj.toString());
            shiftId = UUID.fromString(sIdObj.toString());
        } catch (IllegalArgumentException ex) {
            throw new BusinessException("VALIDATION_ERROR", "Định dạng UUID không hợp lệ.", HttpStatus.BAD_REQUEST);
        }
        Map<String, Object> outcome = participationService.registerShift(userId, campaignId, shiftId, idempotencyKey);
        return ResponseEntity.ok(outcome);
    }

    /**
     * F04 / HM6 / AC07: Đối soát trạng thái thao tác đăng ký theo Idempotency-Key.
     */
    @GetMapping("/registrations/operations/{idempotencyKey}")
    public ResponseEntity<?> getOperation(
        @PathVariable String idempotencyKey,
        @RequestHeader(value = "X-User-Id", required = false) String headerUserId
    ) {
        UUID userId = resolveUserId(headerUserId);
        return ResponseEntity.ok(participationService.getOperation(userId, idempotencyKey));
    }

    /**
     * F05 - Xem danh sách ca và lịch sử đăng ký của bản thân
     */
    @GetMapping("/me/registrations")
    public ResponseEntity<?> getMyRegistrations() {
        UUID userId = accessService.current().id();
        return ResponseEntity.ok(participationService.getMyRegistrations(userId));
    }

    /**
     * F04 - Đăng ký nhận chỗ ca tình nguyện (legacy)
     */
    @PostMapping("/shifts/{id}/registrations")
    public ResponseEntity<?> registerShift(
        @PathVariable UUID id,
        @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        UUID userId = resolveUserId(headerUserId);
        UUID regId = participationService.registerShiftLegacy(userId, id);
        return ResponseEntity.ok(Map.of(
            "registrationId", regId,
            "status", "CONFIRMED",
            "message", "Đăng ký ca thành công!"
        ));
    }

    public record TransferRequest(UUID targetShiftId) {}
    public record CancelRequest(String reason) {}

    @PostMapping("/registrations/{id}/transfer")
    public ResponseEntity<?> transfer(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key,
            @RequestBody TransferRequest body) {
        var result = participationService.transfer(accessService.userId(), id, body.targetShiftId(), key);
        return ResponseEntity.status(result.httpStatus()).body(result.body());
    }

    @PostMapping("/registrations/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key,
            @RequestBody(required = false) CancelRequest body) {
        String reason = body == null || body.reason() == null || body.reason().isBlank()
                ? "Tình nguyện viên hủy ca" : body.reason().strip();
        var result = participationService.cancel(accessService.userId(), id, reason, key);
        return ResponseEntity.status(result.httpStatus()).body(result.body());
    }
}
