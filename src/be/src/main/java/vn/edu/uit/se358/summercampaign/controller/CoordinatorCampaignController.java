package vn.edu.uit.se358.summercampaign.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.repository.CoordinatorCampaignRepository;
import vn.edu.uit.se358.summercampaign.repository.CoordinatorCampaignRepository.*;
import vn.edu.uit.se358.summercampaign.security.AccessService;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/coordinator")
public class CoordinatorCampaignController {

    private final CoordinatorCampaignRepository repo;
    private final AccessService access;
    private final ObjectMapper objectMapper;

    public CoordinatorCampaignController(CoordinatorCampaignRepository repo, AccessService access, ObjectMapper objectMapper) {
        this.repo = repo;
        this.access = access;
        this.objectMapper = objectMapper;
    }

    public record CampaignDraftInput(
        String code,
        String title,
        String description,
        String location,
        String startDate,
        String endDate
    ) {}

    public record SaveCampaignRequest(
        String id,
        Integer version,
        CampaignDraftInput draft
    ) {}

    public record ActivityDraftInput(
        String name,
        String description
    ) {}

    public record SaveActivityRequest(
        String campaignId,
        String id,
        Integer version,
        ActivityDraftInput draft
    ) {}

    public record CommandOutcomeResponse(
        String status,
        Object snapshot,
        String code,
        String message,
        String operationId
    ) {
        public static CommandOutcomeResponse confirmed(Object snapshot) {
            return new CommandOutcomeResponse("confirmed", snapshot, null, null, null);
        }
        public static CommandOutcomeResponse rejected(String code, String message) {
            return new CommandOutcomeResponse("rejected", null, code, message, null);
        }
        public static CommandOutcomeResponse unknown(String operationId) {
            return new CommandOutcomeResponse("unknown", null, null, null, operationId);
        }
    }

    @GetMapping("/campaigns")
    public ResponseEntity<PageResult<ManagedCampaignDto>> listCampaigns(
        @RequestParam(defaultValue = "") String q,
        @RequestParam(defaultValue = "ALL") String status,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize
    ) {
        UUID actorId = actor();
        if (page < 1 || pageSize < 1 || pageSize > 100) {
            throw new BusinessException("VALIDATION", "Phân trang không hợp lệ.", HttpStatus.BAD_REQUEST);
        }
        return ResponseEntity.ok(repo.listCampaigns(actorId, q, status, page, pageSize));
    }

    @GetMapping("/campaigns/{id}")
    public ResponseEntity<ManagedCampaignDto> getCampaign(
        @PathVariable UUID id
    ) {
        UUID actorId = actor();
        access.campaign(id);
        ManagedCampaignDto dto = repo.findCampaignById(id, actorId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND));
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/campaigns")
    public ResponseEntity<CommandOutcomeResponse> createCampaign(
        @RequestBody SaveCampaignRequest request,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        UUID actorId = actor();

        // Idempotency check
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        validateDraft(request.draft());

        LocalDate start = LocalDate.parse(request.draft().startDate());
        LocalDate end = LocalDate.parse(request.draft().endDate());

        ManagedCampaignDto created = repo.createCampaign(
            actorId,
            request.draft().code(),
            request.draft().title(),
            request.draft().description(),
            request.draft().location(),
            start,
            end
        );

        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(created);
        saveIdempotency(actorId, idempotencyKey, "CREATE_CAMPAIGN", UUID.fromString(created.id()), outcome);
        return ResponseEntity.ok(outcome);
    }

    @PutMapping("/campaigns/{id}")
    public ResponseEntity<CommandOutcomeResponse> updateCampaign(
        @PathVariable UUID id,
        @RequestBody SaveCampaignRequest request,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        UUID actorId = actor();
        access.campaign(id);

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        validateDraft(request.draft());

        LocalDate start = LocalDate.parse(request.draft().startDate());
        LocalDate end = LocalDate.parse(request.draft().endDate());

        ManagedCampaignDto updated = repo.updateCampaign(
            actorId,
            id,
            request.version(),
            request.draft().code(),
            request.draft().title(),
            request.draft().description(),
            request.draft().location(),
            start,
            end
        );

        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(updated);
        saveIdempotency(actorId, idempotencyKey, "UPDATE_CAMPAIGN", id, outcome);
        return ResponseEntity.ok(outcome);
    }

    public record CampaignImageRequest(String dataUrl) {}
    public record CampaignImageResponse(String dataUrl, String updatedAt) {}
    public record SavedImageResponse(String updatedAt) {}

    static final int MAX_IMAGE_BYTES = 1024 * 1024;

    /** HM12 AC02: ảnh lưu riêng, không đi qua lệnh lưu chiến dịch để bản ghi idempotency không chứa ảnh. */
    @GetMapping("/campaigns/{id}/image")
    public ResponseEntity<CampaignImageResponse> getImage(@PathVariable UUID id) {
        actor();
        access.campaign(id);
        return repo.findImage(id, false)
            .map(image -> ResponseEntity.ok(new CampaignImageResponse(
                "data:" + image.contentType() + ";base64," + Base64.getEncoder().encodeToString(image.data()),
                image.updatedAt())))
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Chiến dịch chưa có ảnh.", HttpStatus.NOT_FOUND));
    }

    @PutMapping("/campaigns/{id}/image")
    public ResponseEntity<SavedImageResponse> saveImage(
        @PathVariable UUID id,
        @RequestBody CampaignImageRequest request
    ) {
        UUID actorId = actor();
        access.campaign(id);
        if (!repo.campaignExists(id))
            throw new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND);
        DecodedImage image = decodeImage(request == null ? null : request.dataUrl());
        String updatedAt = repo.saveImage(id, actorId, image.contentType(), image.data());
        return ResponseEntity.ok(new SavedImageResponse(updatedAt));
    }

    @DeleteMapping("/campaigns/{id}/image")
    public ResponseEntity<Void> deleteImage(@PathVariable UUID id) {
        actor();
        access.campaign(id);
        repo.deleteImage(id);
        return ResponseEntity.noContent().build();
    }

    record DecodedImage(String contentType, byte[] data) {}

    /** Chỉ nhận JPEG/PNG/WebP ≤ 1 MB; loại khai báo phải khớp chữ ký đầu tệp. */
    static DecodedImage decodeImage(String dataUrl) {
        String invalid = "Ảnh phải là JPEG, PNG hoặc WebP, tối đa 1 MB.";
        if (dataUrl == null || !dataUrl.startsWith("data:")) throw imageError(invalid);
        int comma = dataUrl.indexOf(',');
        String header = comma < 0 ? "" : dataUrl.substring(5, comma);
        if (!header.endsWith(";base64")) throw imageError(invalid);
        String type = header.substring(0, header.length() - ";base64".length()).toLowerCase(Locale.ROOT);
        // Chặn chuỗi quá dài trước khi giải mã: base64 của 1 MB dài khoảng 1,4 triệu ký tự.
        if (dataUrl.length() - comma - 1 > (MAX_IMAGE_BYTES / 3 + 1) * 4) throw imageError(invalid);
        byte[] data;
        try {
            data = Base64.getDecoder().decode(dataUrl.substring(comma + 1));
        } catch (IllegalArgumentException e) {
            throw imageError(invalid);
        }
        if (data.length == 0 || data.length > MAX_IMAGE_BYTES || !matchesSignature(type, data)) throw imageError(invalid);
        return new DecodedImage(type, data);
    }

    private static boolean matchesSignature(String type, byte[] d) {
        return switch (type) {
            case "image/jpeg" -> d.length > 3 && (d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF;
            case "image/png" -> d.length > 8 && (d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G';
            case "image/webp" -> d.length > 12 && d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F'
                && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P';
            default -> false;
        };
    }

    private static BusinessException imageError(String message) {
        return new BusinessException("VALIDATION", message, HttpStatus.BAD_REQUEST, Map.of("image", message));
    }

    @GetMapping("/campaigns/{id}/activities")
    public ResponseEntity<List<ManagedActivityDto>> listActivities(
        @PathVariable UUID id
    ) {
        UUID actorId = actor();
        access.campaign(id);
        repo.findCampaignById(id, actorId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND));

        return ResponseEntity.ok(repo.listActivities(id));
    }

    @PostMapping("/campaigns/{id}/activities")
    public ResponseEntity<CommandOutcomeResponse> createActivity(
        @PathVariable UUID id,
        @RequestBody SaveActivityRequest request,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        UUID actorId = actor();
        access.campaign(id);

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        if (request.draft() == null || request.draft().name() == null || request.draft().name().trim().isBlank()) {
            throw new BusinessException("VALIDATION", "Tên hoạt động không được để trống.", HttpStatus.BAD_REQUEST,
                Map.of("name", "Tên hoạt động không được để trống."));
        }

        ManagedActivityDto created = repo.saveActivity(
            actorId,
            id,
            null,
            request.version(),
            request.draft().name(),
            request.draft().description()
        );

        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(created);
        saveIdempotency(actorId, idempotencyKey, "CREATE_ACTIVITY", UUID.fromString(created.id()), outcome);
        return ResponseEntity.ok(outcome);
    }

    @PutMapping("/campaigns/{id}/activities/{activityId}")
    public ResponseEntity<CommandOutcomeResponse> updateActivity(
        @PathVariable UUID id,
        @PathVariable UUID activityId,
        @RequestBody SaveActivityRequest request,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        UUID actorId = actor();
        access.campaign(id);

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<String> cached = repo.findRequestRecord(actorId, idempotencyKey);
            if (cached.isPresent()) {
                try {
                    CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                    return ResponseEntity.ok(outcome);
                } catch (Exception ignored) {}
            }
        }

        if (request.draft() == null || request.draft().name() == null || request.draft().name().trim().isBlank()) {
            throw new BusinessException("VALIDATION", "Tên hoạt động không được để trống.", HttpStatus.BAD_REQUEST,
                Map.of("name", "Tên hoạt động không được để trống."));
        }

        ManagedActivityDto updated = repo.saveActivity(
            actorId,
            id,
            activityId,
            request.version(),
            request.draft().name(),
            request.draft().description()
        );

        CommandOutcomeResponse outcome = CommandOutcomeResponse.confirmed(updated);
        saveIdempotency(actorId, idempotencyKey, "UPDATE_ACTIVITY", activityId, outcome);
        return ResponseEntity.ok(outcome);
    }

    @GetMapping("/requests/{key}")
    public ResponseEntity<CommandOutcomeResponse> checkIdempotency(
        @PathVariable String key
    ) {
        UUID actorId = actor();
        Optional<String> cached = repo.findRequestRecord(actorId, key);
        if (cached.isPresent()) {
            try {
                CommandOutcomeResponse outcome = objectMapper.readValue(cached.get(), CommandOutcomeResponse.class);
                return ResponseEntity.ok(outcome);
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok(CommandOutcomeResponse.unknown(key));
    }

    private void validateDraft(CampaignDraftInput draft) {
        if (draft == null) {
            throw new BusinessException("VALIDATION", "Dữ liệu chiến dịch không được để trống.", HttpStatus.BAD_REQUEST);
        }
        Map<String, Object> errors = new HashMap<>();
        if (draft.code() == null || draft.code().trim().isBlank()) {
            errors.put("code", "Mã chiến dịch không được để trống.");
        }
        if (draft.title() == null || draft.title().trim().isBlank()) {
            errors.put("title", "Tên chiến dịch không được để trống.");
        }
        if (draft.location() == null || draft.location().trim().isBlank()) {
            errors.put("location", "Địa điểm không được để trống.");
        }
        if (draft.startDate() == null || draft.startDate().isBlank()) {
            errors.put("startDate", "Ngày bắt đầu không được để trống.");
        }
        if (draft.endDate() == null || draft.endDate().isBlank()) {
            errors.put("endDate", "Ngày kết thúc không được để trống.");
        }

        if (draft.startDate() != null && draft.endDate() != null && !draft.startDate().isBlank() && !draft.endDate().isBlank()) {
            try {
                LocalDate s = LocalDate.parse(draft.startDate());
                LocalDate e = LocalDate.parse(draft.endDate());
                if (s.isAfter(e)) {
                    errors.put("endDate", "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.");
                }
            } catch (Exception e) {
                errors.put("date", "Định dạng ngày không hợp lệ (YYYY-MM-DD).");
            }
        }

        if (!errors.isEmpty()) {
            throw new BusinessException("VALIDATION", "Kiểm tra các trường được đánh dấu.", HttpStatus.BAD_REQUEST, errors);
        }
    }

    private void saveIdempotency(UUID actorId, String key, String actionType, UUID targetId, CommandOutcomeResponse outcome) {
        if (key != null && !key.isBlank()) {
            try {
                String body = objectMapper.writeValueAsString(outcome);
                repo.saveRequestRecord(actorId, key, actionType, targetId, "hash", 200, body);
            } catch (Exception ignored) {}
        }
    }

    /** Danh tính lấy từ JWT đã xác minh; chỉ điều phối viên ACTIVE được vào khu quản lý. */
    private UUID actor() {
        var account = access.current();
        if (!"PRIMARY_COORDINATOR".equals(account.role()) && !"COORDINATOR".equals(account.role())) {
            throw new BusinessException("FORBIDDEN", "Bạn không có quyền thực hiện thao tác này.", HttpStatus.FORBIDDEN);
        }
        return account.id();
    }
}
