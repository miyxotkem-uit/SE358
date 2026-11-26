package vn.edu.uit.se358.summercampaign.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository.AttendanceItemRow;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository.AttendanceRecord;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository.IncompleteCounts;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository.RegistrationMeta;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository.ShiftMeta;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository.StoredReceipt;
import vn.edu.uit.se358.summercampaign.security.AccessService;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Supplier;

@Service
public class AttendanceService {
    private static final ZoneOffset VN_ZONE = ZoneOffset.ofHours(7);

    private final AttendanceRepository attendanceRepo;
    private final AccessService accessService;
    private final ObjectMapper objectMapper;

    public AttendanceService(AttendanceRepository attendanceRepo, AccessService accessService, ObjectMapper objectMapper) {
        this.attendanceRepo = attendanceRepo;
        this.accessService = accessService;
        this.objectMapper = objectMapper;
    }

    public record MarkCommand(String status, Integer expectedVersion, String reason) {}

    public record ReopenCommand(String reason) {}

    public record AttendanceItemDto(
        UUID registrationId,
        String volunteerName,
        String email,
        String status,
        String reason,
        Integer version,
        boolean missing
    ) {}

    public record ShiftSummaryDto(
        UUID id,
        UUID campaignId,
        String name,
        OffsetDateTime startTime,
        OffsetDateTime endTime,
        String status,
        OffsetDateTime attendanceClosedAt
    ) {}

    public record AttendanceSheetDto(
        ShiftSummaryDto shift,
        OffsetDateTime serverTime,
        List<AttendanceItemDto> items
    ) {}

    public record ShiftAttendanceResultDto(
        UUID shiftId,
        UUID campaignId,
        String status,
        OffsetDateTime attendanceClosedAt,
        int version
    ) {}

    @Transactional(readOnly = true)
    public AttendanceSheetDto getSheet(UUID shiftId) {
        ensureCoordinatorRole();
        var shiftData = attendanceRepo.findShiftWithServerTime(shiftId).orElseThrow(this::shiftNotFound);
        accessService.campaign(shiftData.shift().campaignId());
        var rows = attendanceRepo.findAttendanceByShift(shiftId).stream()
            .map(this::toItemDto)
            .toList();
        return new AttendanceSheetDto(toShiftSummary(shiftData.shift()), toVnTime(shiftData.serverTime()), rows);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AttendanceItemDto markAttendance(UUID registrationId, MarkCommand command, String idempotencyKey) {
        UUID actorId = ensureCoordinatorRole();
        RegistrationMeta regLookup = attendanceRepo.findRegistration(registrationId).orElseThrow(this::registrationNotFound);
        accessService.campaign(regLookup.campaignId());

        return executeIdempotent(
            actorId,
            idempotencyKey,
            "HM9_MARK_ATTENDANCE",
            registrationId,
            serializeMarkInput(command),
            AttendanceItemDto.class,
            () -> performMark(actorId, regLookup, command)
        );
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShiftAttendanceResultDto closeAttendance(UUID shiftId, String idempotencyKey) {
        UUID actorId = ensureCoordinatorRole();
        ShiftMeta shiftLookup = attendanceRepo.findShift(shiftId).orElseThrow(this::shiftNotFound);
        accessService.campaign(shiftLookup.campaignId());

        return executeIdempotent(
            actorId,
            idempotencyKey,
            "HM9_CLOSE_ATTENDANCE",
            shiftId,
            "shiftId=" + shiftId,
            ShiftAttendanceResultDto.class,
            () -> performClose(actorId, shiftLookup)
        );
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShiftAttendanceResultDto reopenAttendance(UUID shiftId, ReopenCommand command, String idempotencyKey) {
        UUID actorId = ensureCoordinatorRole();
        ShiftMeta shiftLookup = attendanceRepo.findShift(shiftId).orElseThrow(this::shiftNotFound);
        accessService.campaign(shiftLookup.campaignId());

        String cleanedReason = normalizeReason(command == null ? null : command.reason());
        return executeIdempotent(
            actorId,
            idempotencyKey,
            "HM9_REOPEN_ATTENDANCE",
            shiftId,
            "reason=" + (cleanedReason == null ? "" : cleanedReason),
            ShiftAttendanceResultDto.class,
            () -> performReopen(actorId, shiftLookup, cleanedReason)
        );
    }

    private AttendanceItemDto performMark(UUID actorId, RegistrationMeta regLookup, MarkCommand command) {
        if (command == null || (!"PRESENT".equals(command.status()) && !"ABSENT".equals(command.status()))) {
            throw new BusinessException("VALIDATION_ERROR", "Trạng thái điểm danh phải là PRESENT hoặc ABSENT.",
                HttpStatus.BAD_REQUEST, Map.of("status", "Phải là PRESENT hoặc ABSENT"));
        }

        attendanceRepo.lockProfilesInOrder(List.of(actorId, regLookup.userId()));
        attendanceRepo.lockCampaign(regLookup.campaignId()).orElseThrow(this::campaignNotFound);
        ShiftMeta lockedShift = attendanceRepo.lockShift(regLookup.shiftId()).orElseThrow(this::shiftNotFound);
        accessService.campaign(lockedShift.campaignId());
        RegistrationMeta lockedReg = attendanceRepo.lockRegistration(regLookup.id()).orElseThrow(this::registrationNotFound);
        OffsetDateTime now = attendanceRepo.dbNow();

        if (!"CONFIRMED".equals(lockedReg.status())) {
            throw new BusinessException("INVALID_REGISTRATION", "Chỉ điểm danh được đăng ký đang hiệu lực.", HttpStatus.CONFLICT);
        }
        if (lockedShift.attendanceClosedAt() != null) {
            throw new BusinessException("ATTENDANCE_CLOSED", "Ca đã chốt điểm danh; mở lại điểm danh (có lý do) để sửa.", HttpStatus.CONFLICT);
        }
        if ("CANCELLED".equals(lockedShift.status())) {
            throw new BusinessException("ATTENDANCE_NOT_OPEN", "Ca đã hủy, không điểm danh.", HttpStatus.CONFLICT);
        }
        if (now.isBefore(lockedShift.startTime())) {
            throw new BusinessException("ATTENDANCE_NOT_OPEN", "Chưa đến giờ bắt đầu ca, chưa thể điểm danh.", HttpStatus.CONFLICT);
        }

        Optional<AttendanceRecord> currentOpt = attendanceRepo.lockAttendanceByRegistration(lockedReg.id());
        String storedReason = normalizeReason(command.reason());

        if (currentOpt.isEmpty()) {
            if (command.expectedVersion() != null) {
                throw staleVersion();
            }
            AttendanceRecord inserted = attendanceRepo.insertMissingAttendance(
                lockedReg.id(), lockedShift.id(), lockedReg.userId(), command.status(), storedReason
            ).orElseThrow(this::staleVersion);
            recordMarkAudit(actorId, "MARK_ATTENDANCE", lockedShift.campaignId(), inserted.id(), lockedShift.id(),
                lockedReg.id(), "UNMARKED", inserted.status(), storedReason, null, inserted.version(), true);
        } else {
            AttendanceRecord current = currentOpt.get();
            if (!Objects.equals(command.expectedVersion(), current.version())) {
                throw staleVersion();
            }
            boolean isModification = !"UNMARKED".equals(current.status());
            if (isModification && storedReason == null) {
                throw new BusinessException("VALIDATION_ERROR", "Sửa kết quả điểm danh cần nêu lý do.",
                    HttpStatus.BAD_REQUEST, Map.of("reason", "Bắt buộc"));
            }
            AttendanceRecord updated = attendanceRepo.updateAttendance(
                lockedReg.id(), current.version(), command.status(), storedReason
            ).orElseThrow(this::staleVersion);
            recordMarkAudit(actorId, isModification ? "EDIT_ATTENDANCE" : "MARK_ATTENDANCE", lockedShift.campaignId(),
                updated.id(), lockedShift.id(), lockedReg.id(), current.status(), updated.status(), storedReason,
                current.version(), updated.version(), false);
        }

        AttendanceItemRow refreshed = attendanceRepo.findAttendanceItemByRegistration(lockedReg.id())
            .orElseThrow(this::registrationNotFound);
        return toItemDto(refreshed);
    }

    private ShiftAttendanceResultDto performClose(UUID actorId, ShiftMeta shiftLookup) {
        attendanceRepo.lockProfilesInOrder(List.of(actorId));
        attendanceRepo.lockCampaign(shiftLookup.campaignId()).orElseThrow(this::campaignNotFound);
        ShiftMeta lockedShift = attendanceRepo.lockShift(shiftLookup.id()).orElseThrow(this::shiftNotFound);
        accessService.campaign(lockedShift.campaignId());
        OffsetDateTime now = attendanceRepo.dbNow();

        if (lockedShift.attendanceClosedAt() != null) {
            throw new BusinessException("ATTENDANCE_CLOSED", "Ca đã chốt điểm danh.", HttpStatus.CONFLICT);
        }
        if ("CANCELLED".equals(lockedShift.status())) {
            throw new BusinessException("ATTENDANCE_NOT_OPEN", "Ca đã hủy, không thể chốt điểm danh.", HttpStatus.CONFLICT);
        }
        if (now.isBefore(lockedShift.endTime())) {
            throw new BusinessException("SHIFT_NOT_ENDED", "Chỉ chốt được sau giờ kết thúc ca.", HttpStatus.CONFLICT);
        }

        IncompleteCounts counts = attendanceRepo.countShiftAttendanceProgress(lockedShift.id());
        if (counts.incompleteCount() > 0) {
            Map<String, Object> details = new LinkedHashMap<>();
            details.put("incomplete", counts.incompleteCount());
            details.put("unmarked", counts.unmarkedCount());
            details.put("missing", counts.missingCount());
            throw new BusinessException("ATTENDANCE_INCOMPLETE",
                "Còn " + counts.incompleteCount() + " người chưa điểm danh.", HttpStatus.CONFLICT, details);
        }

        ShiftMeta closed = attendanceRepo.closeShiftAttendance(lockedShift.id(), lockedShift.version())
            .orElseThrow(this::staleVersion);
        Map<String, Object> details = new LinkedHashMap<>();
        details.put("campaignId", closed.campaignId());
        details.put("shiftId", closed.id());
        details.put("totalConfirmed", counts.totalConfirmed());
        details.put("presentCount", counts.presentCount());
        details.put("absentCount", counts.absentCount());
        details.put("oldVersion", lockedShift.version());
        details.put("newVersion", closed.version());
        details.put("attendanceClosedAt", toVnTime(closed.attendanceClosedAt()).toString());
        attendanceRepo.insertAuditLog(actorId, "CLOSE_ATTENDANCE", "shifts", closed.id(), toJson(details));

        return new ShiftAttendanceResultDto(
            closed.id(), closed.campaignId(), closed.status(), toVnTime(closed.attendanceClosedAt()), closed.version());
    }

    private ShiftAttendanceResultDto performReopen(UUID actorId, ShiftMeta shiftLookup, String reason) {
        if (reason == null) {
            throw new BusinessException("VALIDATION_ERROR", "Mở lại điểm danh cần nêu lý do.",
                HttpStatus.BAD_REQUEST, Map.of("reason", "Bắt buộc"));
        }

        attendanceRepo.lockProfilesInOrder(List.of(actorId));
        attendanceRepo.lockCampaign(shiftLookup.campaignId()).orElseThrow(this::campaignNotFound);
        ShiftMeta lockedShift = attendanceRepo.lockShift(shiftLookup.id()).orElseThrow(this::shiftNotFound);
        accessService.campaign(lockedShift.campaignId());

        if ("CANCELLED".equals(lockedShift.status())) {
            throw new BusinessException("ATTENDANCE_NOT_OPEN", "Ca đã hủy, không thể mở lại điểm danh.", HttpStatus.CONFLICT);
        }
        if (lockedShift.attendanceClosedAt() == null) {
            throw new BusinessException("ATTENDANCE_NOT_CLOSED", "Ca chưa chốt điểm danh.", HttpStatus.CONFLICT);
        }

        ShiftMeta reopened = attendanceRepo.reopenShiftAttendance(lockedShift.id(), lockedShift.version())
            .orElseThrow(this::staleVersion);
        Map<String, Object> details = new LinkedHashMap<>();
        details.put("campaignId", reopened.campaignId());
        details.put("shiftId", reopened.id());
        details.put("reason", reason);
        details.put("oldVersion", lockedShift.version());
        details.put("newVersion", reopened.version());
        details.put("previousClosedAt", toVnTime(lockedShift.attendanceClosedAt()).toString());
        attendanceRepo.insertAuditLog(actorId, "REOPEN_ATTENDANCE", "shifts", reopened.id(), toJson(details));

        return new ShiftAttendanceResultDto(
            reopened.id(), reopened.campaignId(), reopened.status(), toVnTime(reopened.attendanceClosedAt()), reopened.version());
    }

    private void recordMarkAudit(UUID actorId, String action, UUID campaignId, UUID attendanceId, UUID shiftId,
                                 UUID registrationId, String previousStatus, String newStatus, String reason,
                                 Integer oldVersion, int newVersion, boolean repairedMissing) {
        Map<String, Object> details = new LinkedHashMap<>();
        details.put("campaignId", campaignId);
        details.put("shiftId", shiftId);
        details.put("registrationId", registrationId);
        details.put("previousStatus", previousStatus);
        details.put("newStatus", newStatus);
        details.put("reason", reason);
        details.put("oldVersion", oldVersion);
        details.put("newVersion", newVersion);
        if (repairedMissing) {
            details.put("repairedMissing", true);
        }
        attendanceRepo.insertAuditLog(actorId, action, "attendances", attendanceId, toJson(details));
    }

    private UUID ensureCoordinatorRole() {
        var profile = accessService.current();
        if (!"COORDINATOR".equals(profile.role()) && !"PRIMARY_COORDINATOR".equals(profile.role())) {
            throw new BusinessException("FORBIDDEN", "Bạn không có quyền truy cập chức năng điểm danh.", HttpStatus.FORBIDDEN);
        }
        return profile.id();
    }

    private <T> T executeIdempotent(UUID actorId, String key, String actionType, UUID targetId, String payload,
                                    Class<T> responseType, Supplier<T> action) {
        if (key == null || key.isBlank() || key.length() > 128) {
            throw new BusinessException("VALIDATION_ERROR", "Thiếu hoặc sai Idempotency-Key.", HttpStatus.BAD_REQUEST);
        }
        String digest = computeSha256(actionType + "|" + targetId + "|" + payload);
        attendanceRepo.acquireIdempotencyLock(actorId, key);
        Optional<StoredReceipt> existing = attendanceRepo.findRequestRecord(actorId, key);
        if (existing.isPresent()) {
            StoredReceipt receipt = existing.get();
            if (!digest.equals(receipt.payloadHash())) {
                throw new BusinessException("KEY_REUSED", "Idempotency-Key đã dùng cho yêu cầu khác.", HttpStatus.CONFLICT);
            }
            try {
                return objectMapper.readValue(receipt.responseBody(), responseType);
            } catch (Exception ex) {
                throw new IllegalStateException("RequestRecord hỏng", ex);
            }
        }
        T outcome = action.get();
        attendanceRepo.insertRequestRecord(actorId, key, actionType, targetId, digest, 200, toJson(outcome));
        return outcome;
    }

    private String serializeMarkInput(MarkCommand command) {
        if (command == null) {
            return "null";
        }
        Map<String, Object> canonical = new LinkedHashMap<>();
        canonical.put("status", command.status());
        canonical.put("expectedVersion", command.expectedVersion());
        canonical.put("reason", normalizeReason(command.reason()));
        return toJson(canonical);
    }

    private static String normalizeReason(String reason) {
        if (reason == null) {
            return null;
        }
        String trimmed = reason.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private AttendanceItemDto toItemDto(AttendanceItemRow row) {
        return new AttendanceItemDto(
            row.registrationId(),
            row.volunteerName(),
            row.email(),
            row.status(),
            row.reason(),
            row.version(),
            row.missing()
        );
    }

    private ShiftSummaryDto toShiftSummary(ShiftMeta shift) {
        return new ShiftSummaryDto(
            shift.id(),
            shift.campaignId(),
            shift.name(),
            toVnTime(shift.startTime()),
            toVnTime(shift.endTime()),
            shift.status(),
            toVnTime(shift.attendanceClosedAt())
        );
    }

    private static OffsetDateTime toVnTime(OffsetDateTime value) {
        return value == null ? null : value.withOffsetSameInstant(VN_ZONE);
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            throw new IllegalStateException("Loi tao JSON", ex);
        }
    }

    private static String computeSha256(String raw) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }

    private BusinessException shiftNotFound() {
        return new BusinessException("NOT_FOUND", "Không tìm thấy ca tình nguyện.", HttpStatus.NOT_FOUND);
    }

    private BusinessException registrationNotFound() {
        return new BusinessException("NOT_FOUND", "Không tìm thấy lượt đăng ký.", HttpStatus.NOT_FOUND);
    }

    private BusinessException campaignNotFound() {
        return new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND);
    }

    private BusinessException staleVersion() {
        return new BusinessException("STALE_VERSION", "Dữ liệu điểm danh đã thay đổi; tải lại rồi thử lại.", HttpStatus.CONFLICT);
    }
}
