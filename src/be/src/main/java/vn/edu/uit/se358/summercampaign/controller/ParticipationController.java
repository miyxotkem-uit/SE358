package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.service.ParticipationService;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class ParticipationController {
    private final ParticipationService participationService;

    public ParticipationController(ParticipationService participationService) {
        this.participationService = participationService;
    }

    /**
     * F05 - Xem danh sách ca và lịch sử đăng ký của bản thân
     */
    @GetMapping("/me/registrations")
    public ResponseEntity<?> getMyRegistrations(@RequestHeader(value = "X-User-Id", defaultValue = "a0000000-0000-0000-0000-000000000003") String userIdStr) {
        UUID userId = UUID.fromString(userIdStr);
        return ResponseEntity.ok(participationService.getMyRegistrations(userId));
    }

    /**
     * F04 - Đăng ký nhận chỗ ca tình nguyện
     */
    @PostMapping("/shifts/{id}/registrations")
    public ResponseEntity<?> registerShift(
        @PathVariable UUID id,
        @RequestHeader(value = "X-User-Id", defaultValue = "a0000000-0000-0000-0000-000000000003") String userIdStr,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        UUID userId = UUID.fromString(userIdStr);
        UUID regId = participationService.registerShift(userId, id);
        return ResponseEntity.ok(Map.of(
            "registrationId", regId,
            "status", "CONFIRMED",
            "message", "Đăng ký ca thành công!"
        ));
    }

    /**
     * F05 - Hủy đăng ký ca theo hạn
     */
    @PostMapping("/registrations/{id}/cancel")
    public ResponseEntity<?> cancelRegistration(
        @PathVariable UUID id,
        @RequestHeader(value = "X-User-Id", defaultValue = "a0000000-0000-0000-0000-000000000003") String userIdStr,
        @RequestBody(required = false) Map<String, String> body
    ) {
        UUID userId = UUID.fromString(userIdStr);
        String reason = body != null ? body.getOrDefault("reason", "Tình nguyện viên hủy ca") : "Tình nguyện viên hủy ca";
        participationService.cancelRegistration(userId, id, reason);
        return ResponseEntity.ok(Map.of(
            "status", "CANCELLED",
            "message", "Hủy đăng ký thành công."
        ));
    }
}
