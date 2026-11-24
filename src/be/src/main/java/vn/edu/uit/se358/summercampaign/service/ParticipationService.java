package vn.edu.uit.se358.summercampaign.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.repository.CampaignRepository;
import vn.edu.uit.se358.summercampaign.repository.ParticipationRepository;
import vn.edu.uit.se358.summercampaign.repository.ProfileRepository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ParticipationService {
    private final ProfileRepository profileRepo;
    private final CampaignRepository campaignRepo;
    private final ParticipationRepository participationRepo;
    private final ObjectMapper objectMapper;
    /** Savepoint quanh lệnh chèn đăng ký: trigger CSDL chặn thì chỉ hoàn tác phần chèn, vẫn lưu được kết quả bị từ chối. */
    private final TransactionTemplate savepoint;

    public ParticipationService(ProfileRepository profileRepo, 
                                CampaignRepository campaignRepo, 
                                ParticipationRepository participationRepo,
                                ObjectMapper objectMapper,
                                PlatformTransactionManager transactionManager) {
        this.profileRepo = profileRepo;
        this.campaignRepo = campaignRepo;
        this.participationRepo = participationRepo;
        this.objectMapper = objectMapper;
        this.savepoint = new TransactionTemplate(transactionManager);
        this.savepoint.setPropagationBehavior(TransactionDefinition.PROPAGATION_NESTED);
    }

    public List<ParticipationRepository.RegistrationView> getMyRegistrations(UUID userId) {
        return participationRepo.findMyRegistrations(userId);
    }

    public static String computeAvailability(
        String shiftStatus,
        String campaignStatus,
        OffsetDateTime startTime,
        OffsetDateTime endTime,
        OffsetDateTime openAt,
        OffsetDateTime closeAt,
        int capacity,
        int confirmed,
        OffsetDateTime now
    ) {
        if ("CANCELLED".equalsIgnoreCase(shiftStatus)) {
            return "CANCELLED";
        }
        if ("COMPLETED".equalsIgnoreCase(shiftStatus) || (endTime != null && !now.isBefore(endTime))) {
            return "COMPLETED";
        }
        if (!"PUBLISHED".equalsIgnoreCase(campaignStatus) && !"OPEN".equalsIgnoreCase(campaignStatus)) {
            return "CAMPAIGN_CLOSED";
        }
        OffsetDateTime effectiveClose = closeAt;
        if (startTime != null && (effectiveClose == null || startTime.isBefore(effectiveClose))) {
            effectiveClose = startTime;
        }
        if (effectiveClose != null && !now.isBefore(effectiveClose)) {
            return "CLOSED";
        }
        if (openAt != null && now.isBefore(openAt)) {
            return "NOT_OPEN";
        }
        if (confirmed >= capacity) {
            return "FULL";
        }
        return "AVAILABLE";
    }

    private static OffsetDateTime toOffsetDateTime(Object val) {
        if (val == null) return null;
        java.time.ZoneOffset vnOffset = java.time.ZoneOffset.ofHours(7);
        if (val instanceof OffsetDateTime odt) {
            return odt.withOffsetSameInstant(vnOffset);
        }
        if (val instanceof java.sql.Timestamp ts) {
            return ts.toInstant().atOffset(vnOffset);
        }
        if (val instanceof java.time.Instant inst) {
            return inst.atOffset(vnOffset);
        }
        return OffsetDateTime.parse(val.toString()).withOffsetSameInstant(vnOffset);
    }

    private static String formatIsoOffset(OffsetDateTime odt) {
        return odt.withOffsetSameInstant(java.time.ZoneOffset.ofHours(7)).format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }

    public Map<String, Object> getShiftRegistrationView(UUID campaignId, UUID shiftId, UUID userId) {
        Map<String, Object> row = participationRepo.findShiftForRegistration(campaignId, shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Ca tình nguyện hoặc chiến dịch không tồn tại.", HttpStatus.NOT_FOUND));

        OffsetDateTime start = toOffsetDateTime(row.get("start_time"));
        OffsetDateTime end = toOffsetDateTime(row.get("end_time"));
        OffsetDateTime openAt = toOffsetDateTime(row.get("registration_open_at"));
        OffsetDateTime closeAt = toOffsetDateTime(row.get("registration_close_at"));
        OffsetDateTime deadline = toOffsetDateTime(row.get("transfer_cancel_deadline"));
        OffsetDateTime asOf = toOffsetDateTime(row.get("as_of"));
        if (asOf == null) asOf = OffsetDateTime.now(java.time.ZoneOffset.ofHours(7));

        int capacity = ((Number) row.get("capacity")).intValue();
        int confirmed = ((Number) row.get("confirmed_count")).intValue();
        String shiftStatus = (String) row.get("shift_status");
        String campaignStatus = (String) row.get("campaign_status");

        String availability = computeAvailability(
            shiftStatus, campaignStatus, start, end, openAt, closeAt, capacity, confirmed, asOf
        );

        Map<String, Object> ownReg = null;
        if (userId != null) {
            var optOwn = participationRepo.findOwnRegistration(shiftId, userId);
            if (optOwn.isPresent()) {
                var o = optOwn.get();
                OffsetDateTime createdAt = toOffsetDateTime(o.get("created_at"));
                ownReg = Map.of(
                    "id", o.get("id").toString(),
                    "campaignId", o.get("campaign_id").toString(),
                    "shiftId", o.get("shift_id").toString(),
                    "status", "CONFIRMED",
                    "createdAt", createdAt != null ? formatIsoOffset(createdAt) : formatIsoOffset(asOf)
                );
            }
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", row.get("id").toString());
        res.put("campaignId", row.get("campaign_id").toString());
        res.put("campaignTitle", row.get("campaign_title"));
        res.put("activityId", row.get("activity_id") != null ? row.get("activity_id").toString() : null);
        res.put("name", row.get("name"));
        res.put("location", row.get("location"));
        res.put("startTime", formatIsoOffset(start));
        res.put("endTime", formatIsoOffset(end));
        res.put("registrationOpenAt", formatIsoOffset(openAt));
        res.put("registrationCloseAt", formatIsoOffset(closeAt));
        res.put("transferCancelDeadline", formatIsoOffset(deadline));
        res.put("capacity", capacity);
        res.put("confirmedCount", confirmed);
        res.put("version", ((Number) row.get("version")).intValue());
        res.put("status", shiftStatus);
        res.put("availability", availability);
        res.put("ownRegistration", ownReg);
        res.put("asOf", formatIsoOffset(asOf));
        return res;
    }

    /**
     * F04 / HM6 / AC01 -> AC07: Đăng ký nhận chỗ với Idempotency-Key và kiểm tra ràng buộc.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Map<String, Object> registerShift(UUID userId, UUID campaignId, UUID shiftId, String idempotencyKey) {
        if (idempotencyKey == null || idempotencyKey.isBlank() || idempotencyKey.length() > 128) {
            throw new BusinessException("VALIDATION_ERROR", "Idempotency-Key không hợp lệ hoặc thiếu.", HttpStatus.BAD_REQUEST);
        }

        String payloadFingerprint = sha256Hex(campaignId.toString() + ":" + shiftId.toString());

        var profileOpt = profileRepo.findByIdForUpdate(userId);
        // AC04, AC05: Kiểm tra idempotency trong request_records
        var existing = participationRepo.findRequestRecord(userId, idempotencyKey);
        if (existing.isPresent()) {
            var record = existing.get();
            String storedHash = (String) record.get("payload_hash");
            if (!"HM6_REGISTER".equals(record.get("action_type")) || !payloadFingerprint.equals(storedHash)) {
                throw new BusinessException("KEY_REUSED", "Idempotency-Key đã được sử dụng cho một yêu cầu khác.", HttpStatus.CONFLICT);
            }
            try {
                return objectMapper.readValue((String) record.get("body"), Map.class);
            } catch (Exception ex) {
                throw new RuntimeException("Lỗi đọc kết quả idempotent từ database", ex);
            }
        }

        if (profileOpt.isEmpty()) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "FORBIDDEN", "message", "Hồ sơ không tồn tại hoặc bị khóa."));
        }
        var profile = profileOpt.get();
        if (!"VOLUNTEER".equals(profile.role()) || !"ACTIVE".equals(profile.status())) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "FORBIDDEN", "message", "Chỉ tài khoản tình nguyện viên đang hoạt động mới được đăng ký ca."));
        }

        // 2. Khóa Shift (AC02, AC06)
        var shiftOpt = campaignRepo.findShiftByIdForUpdate(shiftId);
        if (shiftOpt.isEmpty() || !shiftOpt.get().campaignId().equals(campaignId)) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "NOT_FOUND", "message", "Ca tình nguyện không tồn tại."));
        }
        var shift = shiftOpt.get();

        // 3. Kiểm tra trạng thái Chiến dịch
        var campOpt = campaignRepo.findPublicCampaignDetail(campaignId);
        if (campOpt.isEmpty() || (!"OPEN".equalsIgnoreCase(campOpt.get().campaign().status()) && !"PUBLISHED".equalsIgnoreCase(campOpt.get().campaign().status()))) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "CAMPAIGN_CLOSED", "message", "Chiến dịch chưa công bố hoặc đã kết thúc."));
        }

        // 4. Giờ DB hiện tại sau khi chờ khóa (AC06)
        OffsetDateTime now = participationRepo.getDbCurrentTime();

        // 5. Kiểm tra thời hạn mở / đóng ca
        if (shift.status() != null && "CANCELLED".equalsIgnoreCase(shift.status())) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "CANCELLED", "message", "Ca tình nguyện đã bị hủy."));
        }
        if (shift.status() != null && "COMPLETED".equalsIgnoreCase(shift.status()) || (shift.endTime() != null && now.isAfter(shift.endTime()))) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "COMPLETED", "message", "Ca tình nguyện đã kết thúc."));
        }
        if (shift.registrationOpenAt() != null && now.isBefore(shift.registrationOpenAt())) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "NOT_OPEN", "message", "Ca chưa đến thời điểm mở đăng ký."));
        }
        OffsetDateTime effectiveClose = shift.registrationCloseAt();
        if (shift.startTime() != null && (effectiveClose == null || shift.startTime().isBefore(effectiveClose))) {
            effectiveClose = shift.startTime();
        }
        if (effectiveClose != null && !now.isBefore(effectiveClose)) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "CLOSED", "message", "Đã hết hạn đăng ký ca này."));
        }

        // 6. Kiểm tra sức chứa (Capacity - AC02)
        // Đếm lại bằng câu lệnh mới sau khi đã giữ khóa ca: số đếm trong câu FOR UPDATE dùng ảnh chụp lúc bắt đầu chờ khóa,
        // nên không thấy đăng ký vừa được giao dịch đi trước commit (L-21).
        if (shift.capacity() - participationRepo.countConfirmed(shiftId) <= 0) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "FULL", "message", "Ca đã đủ số lượng tình nguyện viên."));
        }

        // 7. Kiểm tra đã đăng ký ca này chưa
        if (participationRepo.isAlreadyRegistered(userId, shiftId)) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "CONFLICT", "message", "Bạn đã đăng ký ca này."));
        }

        // 8. Kiểm tra trùng lịch (Schedule Conflict - AC03)
        if (participationRepo.hasScheduleConflict(userId, shift.startTime(), shift.endTime(), null)) {
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", "CONFLICT", "message", "Bạn đã có lịch đăng ký trùng với thời gian ca này."));
        }

        // 9. Thêm mới Registration và Attendance trong cùng transaction (AC01)
        UUID regId = UUID.randomUUID();
        try {
            savepoint.executeWithoutResult(status -> participationRepo.insertRegistrationAndAttendance(regId, shiftId, campaignId, userId));
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            String msg = ex.getMessage();
            String code = "CONFLICT";
            String text = "Dữ liệu đăng ký không hợp lệ.";
            if (msg != null && msg.contains("capacity")) {
                code = "FULL";
                text = "Ca đã đủ số lượng tình nguyện viên.";
            } else if (msg != null && msg.contains("overlap")) {
                code = "CONFLICT";
                text = "Bạn đã có lịch đăng ký trùng với thời gian ca này.";
            } else if (msg != null && msg.contains("is not accepting registrations")) {
                code = "CLOSED";
                text = "Ca hiện không tiếp nhận đăng ký.";
            }
            return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint,
                Map.of("status", "rejected", "code", code, "message", text));
        }

        // 10. Tạo RegistrationDTO và RegistrationShiftDTO
        String nowIso = now.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
        Map<String, Object> regDto = Map.of(
            "id", regId.toString(),
            "campaignId", campaignId.toString(),
            "shiftId", shiftId.toString(),
            "status", "CONFIRMED",
            "createdAt", nowIso
        );

        Map<String, Object> shiftDto = getShiftRegistrationView(campaignId, shiftId, userId);

        Map<String, Object> outcome = Map.of(
            "status", "confirmed",
            "snapshot", Map.of(
                "registration", regDto,
                "shift", shiftDto
            )
        );

        return saveAndReturnOutcome(userId, idempotencyKey, shiftId, payloadFingerprint, outcome);
    }

    private Map<String, Object> saveAndReturnOutcome(UUID userId, String idempotencyKey, UUID targetId, String payloadHash, Map<String, Object> outcome) {
        try {
            String bodyJson = objectMapper.writeValueAsString(outcome);
            participationRepo.insertRequestRecord(userId, idempotencyKey, "HM6_REGISTER", targetId, payloadHash, 200, bodyJson);
        } catch (Exception ex) {
            throw new RuntimeException("Lỗi lưu receipt idempotent", ex);
        }
        return outcome;
    }

    public Map<String, Object> getOperation(UUID userId, String idempotencyKey) {
        var existing = participationRepo.findRequestRecord(userId, idempotencyKey);
        if (existing.isEmpty() || !"HM6_REGISTER".equals(existing.get().get("action_type"))) {
            return Map.of("status", "unknown", "operationId", idempotencyKey);
        }
        try {
            return objectMapper.readValue((String) existing.get().get("body"), Map.class);
        } catch (Exception ex) {
            return Map.of("status", "unknown", "operationId", idempotencyKey);
        }
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public UUID registerShiftLegacy(UUID userId, UUID shiftId) {
        UUID campaignId = participationRepo.campaignOfShift(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Ca tình nguyện không tồn tại.", HttpStatus.NOT_FOUND));
        Map<String, Object> outcome = registerShift(userId, campaignId, shiftId, UUID.randomUUID().toString());
        if ("confirmed".equals(outcome.get("status"))) {
            Map<?, ?> snap = (Map<?, ?>) outcome.get("snapshot");
            Map<?, ?> reg = (Map<?, ?>) snap.get("registration");
            return UUID.fromString(reg.get("id").toString());
        }
        throw new BusinessException((String) outcome.get("code"), (String) outcome.get("message"), HttpStatus.CONFLICT);
    }

    public record ChangeResult(int httpStatus, Map<String, Object> body) {}

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ChangeResult transfer(UUID actor, UUID id, UUID target, String key) {
        if (target == null) {
            throw new BusinessException("VALIDATION_ERROR", "Thiếu targetShiftId.", HttpStatus.BAD_REQUEST);
        }
        return changeRegistration(actor, id, target, "", key);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ChangeResult cancel(UUID actor, UUID id, String reason, String key) {
        return changeRegistration(actor, id, null, reason, key);
    }

    private ChangeResult changeRegistration(UUID actor, UUID id, UUID target, String reason, String key) {
        if (key == null || key.isBlank() || key.length() > 128) {
            throw new BusinessException("VALIDATION_ERROR", "Idempotency-Key không hợp lệ.", HttpStatus.BAD_REQUEST);
        }
        var profile = profileRepo.findByIdForUpdate(actor);
        if (profile.isEmpty() || !"VOLUNTEER".equals(profile.get().role()) || !"ACTIVE".equals(profile.get().status())) {
            throw new BusinessException("FORBIDDEN", "Cần tài khoản tình nguyện viên đang hoạt động.", HttpStatus.FORBIDDEN);
        }
        var source = participationRepo.ownedSource(actor, id, false).orElseThrow(this::sourceNotFound);
        String action = target == null ? "HM8_CANCEL" : "HM8_TRANSFER";
        String hash = sha256Hex(encode(List.of(action, id, target == null ? reason : target)));
        var previous = participationRepo.findRequestRecord(actor, key);
        if (previous.isPresent()) {
            var row = previous.get();
            if (!action.equals(row.get("action_type")) || !hash.equals(row.get("payload_hash"))) {
                throw new BusinessException("KEY_REUSED", "Key đã được dùng cho nội dung khác.", HttpStatus.CONFLICT);
            }
            try {
                var body = objectMapper.readValue((String) row.get("body"),
                        new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
                return new ChangeResult((Integer) row.get("response_status"), body);
            } catch (com.fasterxml.jackson.core.JsonProcessingException ex) {
                throw new IllegalStateException("Không đọc được kết quả yêu cầu.", ex);
            }
        }

        String campaignStatus = participationRepo.lockCampaignStatus(source.campaignId());
        var ids = target == null ? List.of(source.shiftId()) : List.of(source.shiftId(), target);
        var shifts = participationRepo.lockShifts(source.campaignId(), ids);
        var current = participationRepo.ownedSource(actor, id, true).orElseThrow(this::sourceNotFound);
        var from = shifts.stream().filter(s -> s.id().equals(current.shiftId())).findFirst().orElseThrow(this::sourceNotFound);
        var to = shifts.stream().filter(s -> s.id().equals(target)).findFirst();
        OffsetDateTime now = participationRepo.getDbCurrentTime();
        ChangeResult result;
        try {
            if (!"CONFIRMED".equals(current.status())) {
                throw conflict("REGISTRATION_NOT_ACTIVE", "Đăng ký không còn hiệu lực.");
            }
            if (!now.isBefore(from.deadline())) {
                throw conflict("DEADLINE_PASSED", "Đã đến hạn đổi hoặc hủy ca.");
            }
            if (!"SCHEDULED".equals(from.status()) || from.attendanceClosed()) {
                throw conflict("CLOSED", "Ca nguồn đã đóng.");
            }
            if (target == null) {
                participationRepo.cancelRegistration(id, reason);
                result = new ChangeResult(200, Map.of("status", "CANCELLED", "registrationId", id,
                        "message", "Hủy đăng ký thành công."));
            } else if (target.equals(from.id())) {
                result = new ChangeResult(200, Map.of("status", "CONFIRMED", "registrationId", id));
            } else {
                var dest = to.orElseThrow(() -> conflict("INVALID_TARGET", "Ca đích không thuộc chiến dịch."));
                if (dest.attendanceClosed()) throw conflict("CLOSED", "Ca đích đã chốt điểm danh.");
                String availability = computeAvailability(dest.status(), campaignStatus, dest.start(), dest.end(),
                        dest.openAt(), dest.closeAt(), dest.capacity(), participationRepo.countConfirmed(target), now);
                if (!"AVAILABLE".equals(availability)) throw conflict(availability, "Ca đích không thể nhận đăng ký.");
                if (participationRepo.hasScheduleConflict(actor, dest.start(), dest.end(), from.id())) {
                    throw conflict("CONFLICT", "Ca đích trùng lịch đã đăng ký.");
                }
                UUID newId = UUID.randomUUID();
                participationRepo.transferRegistration(id, newId, target, source.campaignId(), actor);
                result = new ChangeResult(200, Map.of("status", "TRANSFERRED", "registrationId", id,
                        "transferredToId", newId, "targetShiftId", target));
            }
        } catch (BusinessException rejection) {
            result = new ChangeResult(rejection.getHttpStatus().value(),
                    Map.of("error", rejection.getErrorCode(), "message", rejection.getMessage()));
        }
        String body = encode(result.body());
        if (result.httpStatus() == 200 && !from.id().equals(target)) {
            participationRepo.auditChange(actor, action, id, body);
        }
        participationRepo.insertRequestRecord(actor, key, action, id, hash, result.httpStatus(), body);
        return result;
    }

    private BusinessException sourceNotFound() {
        return new BusinessException("NOT_FOUND", "Không tìm thấy đăng ký của bạn.", HttpStatus.NOT_FOUND);
    }

    private BusinessException conflict(String code, String message) {
        return new BusinessException(code, message, HttpStatus.CONFLICT);
    }

    private String encode(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (com.fasterxml.jackson.core.JsonProcessingException ex) {
            throw new IllegalStateException("Không ghi được dữ liệu yêu cầu.", ex);
        }
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(e);
        }
    }
}
