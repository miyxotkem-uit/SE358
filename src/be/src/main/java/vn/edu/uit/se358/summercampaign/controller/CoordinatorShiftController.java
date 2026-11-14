package vn.edu.uit.se358.summercampaign.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.repository.CoordinatorShiftRepository;
import vn.edu.uit.se358.summercampaign.repository.CoordinatorShiftRepository.*;
import vn.edu.uit.se358.summercampaign.security.AccessService;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/coordinator")
public class CoordinatorShiftController {

    private final CoordinatorShiftRepository repo;
    private final AccessService access;
    private final ObjectMapper objectMapper;

    public CoordinatorShiftController(CoordinatorShiftRepository repo, AccessService access, ObjectMapper objectMapper) {
        this.repo = repo;
        this.access = access;
        this.objectMapper = objectMapper;
    }

    public record CommandOutcomeResponse(
        String status,
        Object data,
        String message
    ) {
        public static CommandOutcomeResponse confirmed(Object data) {
            return new CommandOutcomeResponse("CONFIRMED", data, null);
        }
        public static CommandOutcomeResponse unknown(String key) {
            return new CommandOutcomeResponse("UNKNOWN", null, "Không tìm thấy kết quả của lệnh với khóa " + key);
        }
    }

    public record CancelShiftRequest(String reason) {}

    @GetMapping("/campaigns/{campaignId}/shifts")
    public ResponseEntity<List<ShiftSummaryDto>> listShifts(
        @PathVariable UUID campaignId,
        @RequestParam(required = false) UUID activityId
    ) {
        access.campaign(campaignId);
        return ResponseEntity.ok(repo.listShiftsByCampaign(campaignId, activityId));
    }

    @GetMapping("/shifts/{shiftId}")
    public ResponseEntity<ShiftSummaryDto> getShift(@PathVariable UUID shiftId) {
        ShiftSummaryDto shift = repo.findShiftById(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy ca tình nguyện.", HttpStatus.NOT_FOUND));
        access.campaign(UUID.fromString(shift.campaignId()));
        return ResponseEntity.ok(shift);
    }

    /** Ca có thể không gắn hoạt động (giao diện HM4 cho phép), nên có thêm đường dẫn không có activityId. */
    @PostMapping({"/campaigns/{campaignId}/activities/{activityId}/shifts", "/campaigns/{campaignId}/shifts"})
    public ResponseEntity<CommandOutcomeResponse> createShift(
        @PathVariable UUID campaignId,
        @PathVariable(required = false) UUID activityId,
        @RequestBody SaveShiftRequest request,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        access.campaign(campaignId);
        UUID actorId = access.userId();

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        ShiftSummaryDto created = repo.createShift(campaignId, activityId, request.draft());
        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(created);
        saveIdempotency(actorId, idempotencyKey, "CREATE_SHIFT", UUID.fromString(created.id()), outcome);

        return ResponseEntity.ok(outcome);
    }

    @PutMapping({"/campaigns/{campaignId}/activities/{activityId}/shifts/{shiftId}", "/campaigns/{campaignId}/shifts/{shiftId}"})
    public ResponseEntity<CommandOutcomeResponse> updateShift(
        @PathVariable UUID campaignId,
        @PathVariable(required = false) UUID activityId,
        @PathVariable UUID shiftId,
        @RequestBody SaveShiftRequest request,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        access.campaign(campaignId);
        UUID actorId = access.userId();

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        ShiftSummaryDto updated = repo.updateShift(campaignId, activityId, shiftId, request.version(), request.draft());
        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(updated);
        saveIdempotency(actorId, idempotencyKey, "UPDATE_SHIFT", shiftId, outcome);

        return ResponseEntity.ok(outcome);
    }

    @PostMapping("/shifts/{shiftId}/cancel")
    public ResponseEntity<CommandOutcomeResponse> cancelShift(
        @PathVariable UUID shiftId,
        @RequestBody CancelShiftRequest request,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        ShiftSummaryDto shift = repo.findShiftById(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy ca tình nguyện.", HttpStatus.NOT_FOUND));

        access.campaign(UUID.fromString(shift.campaignId()));
        UUID actorId = access.userId();

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        ShiftCancelOutcome outcomeData = repo.cancelShift(shiftId, actorId, request != null ? request.reason() : null);
        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(outcomeData);
        saveIdempotency(actorId, idempotencyKey, "CANCEL_SHIFT", shiftId, outcome);

        return ResponseEntity.ok(outcome);
    }

    @PostMapping("/campaigns/{campaignId}/publish")
    public ResponseEntity<CommandOutcomeResponse> publishCampaign(
        @PathVariable UUID campaignId,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        access.campaign(campaignId);
        UUID actorId = access.userId();

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        CampaignLifecycleOutcome outcomeData = repo.publishCampaign(campaignId, actorId);
        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(outcomeData);
        saveIdempotency(actorId, idempotencyKey, "PUBLISH_CAMPAIGN", campaignId, outcome);

        return ResponseEntity.ok(outcome);
    }

    @PostMapping("/campaigns/{campaignId}/close")
    public ResponseEntity<CommandOutcomeResponse> closeCampaign(
        @PathVariable UUID campaignId,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        access.campaign(campaignId);
        UUID actorId = access.userId();

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        CampaignLifecycleOutcome outcomeData = repo.closeCampaign(campaignId, actorId);
        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(outcomeData);
        saveIdempotency(actorId, idempotencyKey, "CLOSE_CAMPAIGN", campaignId, outcome);

        return ResponseEntity.ok(outcome);
    }

    private void saveIdempotency(UUID actorId, String key, String actionType, UUID targetId, CommandOutcomeResponse outcome) {
        if (key != null && !key.isBlank()) {
            try {
                String body = objectMapper.writeValueAsString(outcome);
                repo.saveRequestRecord(actorId, key, actionType, targetId, "hash", 200, body);
            } catch (Exception ignored) {}
        }
    }
}
