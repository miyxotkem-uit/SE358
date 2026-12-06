package vn.edu.uit.se358.summercampaign.repository;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.*;

@Repository
public class CoordinatorShiftRepository {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final NamedParameterJdbcTemplate jdbc;
    private final ObjectMapper objectMapper;

    public CoordinatorShiftRepository(NamedParameterJdbcTemplate jdbc, ObjectMapper objectMapper) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
    }

    public record ShiftSummaryDto(
        String id,
        String campaignId,
        String activityId,
        String activityName,
        String name,
        String location,
        String startTime,
        String endTime,
        String registrationOpenAt,
        String registrationCloseAt,
        String transferCancelDeadline,
        int capacity,
        int confirmedCount,
        String status,
        String cancellationReason,
        String attendanceClosedAt,
        int version,
        boolean canEdit,
        boolean canCancel
    ) {}

    public record ShiftDraftInput(
        String name,
        String location,
        String startTime,
        String endTime,
        String registrationOpenAt,
        String registrationCloseAt,
        String transferCancelDeadline,
        Integer capacity
    ) {}

    public record SaveShiftRequest(
        Integer version,
        ShiftDraftInput draft
    ) {}

    public record ShiftCancelOutcome(
        String shiftId,
        String status,
        int affectedRegistrations,
        String reason
    ) {}

    public record CampaignLifecycleOutcome(
        String campaignId,
        String status,
        int version
    ) {}

    public List<ShiftSummaryDto> listShiftsByCampaign(UUID campaignId, UUID activityId) {
        String sql = """
            SELECT s.id, s.campaign_id, s.activity_id, a.name AS activity_name,
                   s.name, s.location, s.start_time, s.end_time,
                   s.registration_open_at, s.registration_close_at, s.transfer_cancel_deadline,
                   s.capacity, s.status, s.cancellation_reason, s.attendance_closed_at,
                   s.version,
                   COUNT(r.id) FILTER (WHERE r.status = 'CONFIRMED') AS confirmed_count,
                   clock_timestamp() AS db_now
            FROM shifts s
            LEFT JOIN activities a ON s.activity_id = a.id
            LEFT JOIN registrations r ON r.shift_id = s.id
            WHERE s.campaign_id = :campaignId
              AND (CAST(:activityId AS uuid) IS NULL OR s.activity_id = CAST(:activityId AS uuid))
            GROUP BY s.id, s.campaign_id, s.activity_id, a.name, s.name, s.location,
                     s.start_time, s.end_time, s.registration_open_at, s.registration_close_at,
                     s.transfer_cancel_deadline, s.capacity, s.status, s.cancellation_reason,
                     s.attendance_closed_at, s.version
            ORDER BY s.start_time ASC, s.id ASC
        """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("campaignId", campaignId)
            .addValue("activityId", activityId);

        return jdbc.query(sql, params, this::mapShiftRow);
    }

    public Optional<ShiftSummaryDto> findShiftById(UUID shiftId) {
        String sql = """
            SELECT s.id, s.campaign_id, s.activity_id, a.name AS activity_name,
                   s.name, s.location, s.start_time, s.end_time,
                   s.registration_open_at, s.registration_close_at, s.transfer_cancel_deadline,
                   s.capacity, s.status, s.cancellation_reason, s.attendance_closed_at,
                   s.version,
                   COUNT(r.id) FILTER (WHERE r.status = 'CONFIRMED') AS confirmed_count,
                   clock_timestamp() AS db_now
            FROM shifts s
            LEFT JOIN activities a ON s.activity_id = a.id
            LEFT JOIN registrations r ON r.shift_id = s.id
            WHERE s.id = :shiftId
            GROUP BY s.id, s.campaign_id, s.activity_id, a.name, s.name, s.location,
                     s.start_time, s.end_time, s.registration_open_at, s.registration_close_at,
                     s.transfer_cancel_deadline, s.capacity, s.status, s.cancellation_reason,
                     s.attendance_closed_at, s.version
        """;

        List<ShiftSummaryDto> list = jdbc.query(sql, Map.of("shiftId", shiftId), this::mapShiftRow);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Transactional
    public ShiftSummaryDto createShift(UUID campaignId, UUID activityId, ShiftDraftInput draft) {
        validateDraft(draft);

        // Kiểm tra chiến dịch
        var campaignRow = getCampaignDatesAndStatus(campaignId);
        LocalDate campStart = campaignRow.startDate();
        LocalDate campEnd = campaignRow.endDate();

        // Kiểm tra hoạt động thuộc chiến dịch
        if (activityId != null) {
            Integer actCount = jdbc.queryForObject(
                "SELECT count(*) FROM activities WHERE id = :activityId AND campaign_id = :campaignId",
                Map.of("activityId", activityId, "campaignId", campaignId),
                Integer.class
            );
            if (actCount == null || actCount == 0) {
                throw new BusinessException("NOT_FOUND", "Hoạt động không thuộc chiến dịch này.", HttpStatus.NOT_FOUND);
            }
        }

        OffsetDateTime start = OffsetDateTime.parse(draft.startTime());
        OffsetDateTime end = OffsetDateTime.parse(draft.endTime());
        OffsetDateTime regOpen = OffsetDateTime.parse(draft.registrationOpenAt());
        OffsetDateTime regClose = OffsetDateTime.parse(draft.registrationCloseAt());
        OffsetDateTime cancelDeadline = OffsetDateTime.parse(draft.transferCancelDeadline());

        validateShiftTimes(start, end, regOpen, regClose, cancelDeadline, campStart, campEnd);

        UUID shiftId = UUID.randomUUID();
        String insertSql = """
            INSERT INTO shifts (
                id, campaign_id, activity_id, name, location,
                start_time, end_time, registration_open_at, registration_close_at,
                transfer_cancel_deadline, capacity, status, version
            ) VALUES (
                :id, :campaignId, :activityId, :name, :location,
                :start, :end, :regOpen, :regClose,
                :cancelDeadline, :capacity, 'SCHEDULED', 0
            )
        """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("id", shiftId)
            .addValue("campaignId", campaignId)
            .addValue("activityId", activityId)
            .addValue("name", draft.name().trim())
            .addValue("location", draft.location().trim())
            .addValue("start", start)
            .addValue("end", end)
            .addValue("regOpen", regOpen)
            .addValue("regClose", regClose)
            .addValue("cancelDeadline", cancelDeadline)
            .addValue("capacity", draft.capacity());

        jdbc.update(insertSql, params);

        // Tăng version chiến dịch
        jdbc.update("UPDATE campaigns SET version = version + 1, updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE id = :id",
            Map.of("id", campaignId));

        return findShiftById(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy ca vừa tạo.", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public ShiftSummaryDto updateShift(UUID campaignId, UUID activityId, UUID shiftId, Integer expectedVersion, ShiftDraftInput draft) {
        validateDraft(draft);

        jdbc.query("SELECT id FROM campaigns WHERE id = :id FOR NO KEY UPDATE", Map.of("id", campaignId), (rs, i) -> rs.getObject("id", UUID.class));
        jdbc.query("SELECT id FROM shifts WHERE id = :id FOR UPDATE", Map.of("id", shiftId), (rs, i) -> rs.getObject("id", UUID.class));

        ShiftSummaryDto current = findShiftById(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy ca tình nguyện.", HttpStatus.NOT_FOUND));

        if (!current.campaignId().equals(campaignId.toString())) {
            throw new BusinessException("VALIDATION", "Ca không thuộc chiến dịch chỉ định.", HttpStatus.BAD_REQUEST);
        }

        // Hoạt động trong đường dẫn phải thuộc cùng chiến dịch (giống createShift), tránh gắn ca sang chiến dịch khác.
        if (activityId != null) {
            Integer actCount = jdbc.queryForObject(
                "SELECT count(*) FROM activities WHERE id = :activityId AND campaign_id = :campaignId",
                Map.of("activityId", activityId, "campaignId", campaignId),
                Integer.class
            );
            if (actCount == null || actCount == 0) {
                throw new BusinessException("NOT_FOUND", "Hoạt động không thuộc chiến dịch này.", HttpStatus.NOT_FOUND);
            }
        }

        if (expectedVersion != null && current.version() != expectedVersion) {
            throw new BusinessException("STALE_VERSION", "Ca tình nguyện đã được cập nhật ở nơi khác. Vui lòng tải lại trang.", HttpStatus.CONFLICT);
        }

        if ("CANCELLED".equals(current.status())) {
            throw new BusinessException("VALIDATION", "Ca đã bị hủy, không thể chỉnh sửa.", HttpStatus.BAD_REQUEST);
        }

        if (current.attendanceClosedAt() != null) {
            throw new BusinessException("VALIDATION", "Ca đã đóng điểm danh, không thể chỉnh sửa thông tin nghiệp vụ.", HttpStatus.BAD_REQUEST);
        }

        if (draft.capacity() < current.confirmedCount()) {
            throw new BusinessException("VALIDATION",
                "Sức chứa (" + draft.capacity() + ") không được nhỏ hơn số người đã đăng ký (" + current.confirmedCount() + ").",
                HttpStatus.BAD_REQUEST);
        }

        OffsetDateTime start = OffsetDateTime.parse(draft.startTime());
        OffsetDateTime end = OffsetDateTime.parse(draft.endTime());
        OffsetDateTime regOpen = OffsetDateTime.parse(draft.registrationOpenAt());
        OffsetDateTime regClose = OffsetDateTime.parse(draft.registrationCloseAt());
        OffsetDateTime cancelDeadline = OffsetDateTime.parse(draft.transferCancelDeadline());

        OffsetDateTime currentStart = OffsetDateTime.parse(current.startTime());
        OffsetDateTime currentEnd = OffsetDateTime.parse(current.endTime());

        // Ca đã có đăng ký CONFIRMED tuyệt đối không được đổi giờ
        if (current.confirmedCount() > 0 && (!currentStart.isEqual(start) || !currentEnd.isEqual(end))) {
            throw new BusinessException("VALIDATION", "Ca đã có người đăng ký không được thay đổi thời gian.", HttpStatus.BAD_REQUEST);
        }

        var campaignRow = getCampaignDatesAndStatus(campaignId);
        validateShiftTimes(start, end, regOpen, regClose, cancelDeadline, campaignRow.startDate(), campaignRow.endDate());

        String updateSql = """
            UPDATE shifts
            SET name = :name,
                location = :location,
                activity_id = :activityId,
                start_time = :start,
                end_time = :end,
                registration_open_at = :regOpen,
                registration_close_at = :regClose,
                transfer_cancel_deadline = :cancelDeadline,
                capacity = :capacity,
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE id = :shiftId AND version = :expectedVersion
        """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("shiftId", shiftId)
            .addValue("expectedVersion", current.version())
            .addValue("activityId", activityId)
            .addValue("name", draft.name().trim())
            .addValue("location", draft.location().trim())
            .addValue("start", start)
            .addValue("end", end)
            .addValue("regOpen", regOpen)
            .addValue("regClose", regClose)
            .addValue("cancelDeadline", cancelDeadline)
            .addValue("capacity", draft.capacity());

        int updated = jdbc.update(updateSql, params);
        if (updated == 0) {
            throw new BusinessException("STALE_VERSION", "Ca tình nguyện đã được cập nhật ở nơi khác.", HttpStatus.CONFLICT);
        }

        jdbc.update("UPDATE campaigns SET version = version + 1, updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE id = :id",
            Map.of("id", campaignId));

        return findShiftById(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy ca tình nguyện.", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public ShiftCancelOutcome cancelShift(UUID shiftId, UUID actorId, String reason) {
        if (reason == null || reason.trim().isBlank()) {
            throw new BusinessException("VALIDATION", "Lý do hủy ca không được để trống.", HttpStatus.BAD_REQUEST);
        }

        UUID campaignId = jdbc.query(
            "SELECT campaign_id FROM shifts WHERE id = :shiftId",
            Map.of("shiftId", shiftId),
            (rs, i) -> rs.getObject("campaign_id", UUID.class)
        ).stream().findFirst().orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy ca tình nguyện.", HttpStatus.NOT_FOUND));

        // Khóa theo thứ tự campaigns (FOR NO KEY UPDATE) -> shifts (FOR UPDATE) trước khi hủy, vừa tuần tự hóa theo chiến dịch vừa chặn registerShift chen giữa (T08).
        jdbc.query("SELECT id FROM campaigns WHERE id = :id FOR NO KEY UPDATE", Map.of("id", campaignId), (rs, i) -> rs.getObject("id", UUID.class));
        jdbc.query("SELECT id FROM shifts WHERE id = :id FOR UPDATE", Map.of("id", shiftId), (rs, i) -> rs.getObject("id", UUID.class));

        ShiftSummaryDto current = findShiftById(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy ca tình nguyện.", HttpStatus.NOT_FOUND));

        if (!"SCHEDULED".equals(current.status())) {
            throw new BusinessException("VALIDATION", "Chỉ có thể hủy ca đang ở trạng thái SCHEDULED.", HttpStatus.BAD_REQUEST);
        }

        OffsetDateTime dbNow = jdbc.queryForObject("SELECT clock_timestamp()", Map.of(), OffsetDateTime.class);
        OffsetDateTime start = OffsetDateTime.parse(current.startTime());
        if (!start.isAfter(dbNow)) {
            throw new BusinessException("VALIDATION", "Chỉ có thể hủy ca trước giờ bắt đầu.", HttpStatus.BAD_REQUEST);
        }

        // Hủy các đăng ký CONFIRMED
        int cancelledRegistrations = jdbc.update(
            "UPDATE registrations SET status = 'CANCELLED', updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE shift_id = :shiftId AND status = 'CONFIRMED'",
            Map.of("shiftId", shiftId)
        );

        // Đổi trạng thái ca
        String cancelSql = """
            UPDATE shifts
            SET status = 'CANCELLED',
                cancellation_reason = :reason,
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE id = :shiftId
        """;
        jdbc.update(cancelSql, Map.of("shiftId", shiftId, "reason", reason.trim()));

        // Tăng version campaign
        jdbc.update("UPDATE campaigns SET version = version + 1, updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE id = :id",
            Map.of("id", UUID.fromString(current.campaignId())));

        // Ghi audit log
        Map<String, Object> payload = Map.of(
            "shiftId", shiftId.toString(),
            "reason", reason.trim(),
            "affectedRegistrations", cancelledRegistrations
        );
        saveAuditLog(actorId, "CANCEL_SHIFT", "shifts", shiftId, payload);

        return new ShiftCancelOutcome(shiftId.toString(), "CANCELLED", cancelledRegistrations, reason.trim());
    }

    @Transactional
    public CampaignLifecycleOutcome publishCampaign(UUID campaignId, UUID actorId) {
        var campaign = getCampaignDatesAndStatus(campaignId);

        if (!"DRAFT".equals(campaign.status())) {
            throw new BusinessException("VALIDATION", "Chỉ có thể công bố chiến dịch đang ở trạng thái nháp (DRAFT).", HttpStatus.BAD_REQUEST);
        }

        Integer validShifts = jdbc.queryForObject(
            "SELECT count(*) FROM shifts WHERE campaign_id = :campaignId AND status = 'SCHEDULED'",
            Map.of("campaignId", campaignId),
            Integer.class
        );

        if (validShifts == null || validShifts == 0) {
            throw new BusinessException("VALIDATION", "Chiến dịch phải có ít nhất một ca tình nguyện hợp lệ để công bố.", HttpStatus.BAD_REQUEST);
        }

        jdbc.update(
            "UPDATE campaigns SET status = 'PUBLISHED', version = version + 1, updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE id = :id",
            Map.of("id", campaignId)
        );

        int newVersion = jdbc.queryForObject("SELECT version FROM campaigns WHERE id = :id", Map.of("id", campaignId), Integer.class);

        saveAuditLog(actorId, "PUBLISH_CAMPAIGN", "campaigns", campaignId, Map.of("status", "PUBLISHED", "validShifts", validShifts));

        return new CampaignLifecycleOutcome(campaignId.toString(), "PUBLISHED", newVersion);
    }

    @Transactional
    public CampaignLifecycleOutcome closeCampaign(UUID campaignId, UUID actorId) {
        var campaign = getCampaignDatesAndStatus(campaignId);

        if (!"PUBLISHED".equals(campaign.status())) {
            throw new BusinessException("VALIDATION", "Chỉ có thể đóng nhận đăng ký cho chiến dịch đang công bố (PUBLISHED).", HttpStatus.BAD_REQUEST);
        }

        jdbc.update(
            "UPDATE campaigns SET status = 'CLOSED', version = version + 1, updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE id = :id",
            Map.of("id", campaignId)
        );

        int newVersion = jdbc.queryForObject("SELECT version FROM campaigns WHERE id = :id", Map.of("id", campaignId), Integer.class);

        saveAuditLog(actorId, "CLOSE_CAMPAIGN", "campaigns", campaignId, Map.of("status", "CLOSED"));

        return new CampaignLifecycleOutcome(campaignId.toString(), "CLOSED", newVersion);
    }

    public Optional<String> findRequestRecord(UUID actorId, String requestKey) {
        String sql = "SELECT response_body::text FROM request_records WHERE actor_id = :actorId AND request_key = :requestKey";
        List<String> list = jdbc.query(sql, Map.of("actorId", actorId, "requestKey", requestKey), (rs, i) -> rs.getString("response_body"));
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public void saveRequestRecord(UUID actorId, String requestKey, String actionType, UUID targetId, String payloadHash, int status, String jsonBody) {
        String sql = """
            INSERT INTO request_records (actor_id, request_key, action_type, target_id, payload_hash, response_status, response_body)
            VALUES (:actorId, :requestKey, :actionType, :targetId, :payloadHash, :status, :body::jsonb)
            ON CONFLICT (actor_id, request_key) DO NOTHING
        """;
        jdbc.update(sql, Map.of(
            "actorId", actorId,
            "requestKey", requestKey,
            "actionType", actionType,
            "targetId", targetId != null ? targetId : UUID.fromString("00000000-0000-0000-0000-000000000000"),
            "payloadHash", payloadHash != null ? payloadHash : "hash",
            "status", status,
            "body", jsonBody
        ));
    }

    /**
     * Cột thật của audit_logs là target_type/details. Không nuốt lỗi SQL: trong giao dịch PostgreSQL,
     * một câu lỗi làm hủy cả giao dịch, nuốt lỗi sẽ khiến API báo thành công trong khi dữ liệu bị hoàn tác.
     */
    private void saveAuditLog(UUID actorId, String action, String targetType, UUID targetId, Map<String, Object> payload) {
        String json;
        try {
            json = objectMapper.writeValueAsString(payload);
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            json = "{}";
        }
        String sql = """
            INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, details)
            VALUES (gen_random_uuid(), :actorId, :action, :targetType, :targetId, :details::jsonb)
        """;
        jdbc.update(sql, Map.of(
            "actorId", actorId,
            "action", action,
            "targetType", targetType,
            "targetId", targetId,
            "details", json
        ));
    }

    private record CampaignMeta(LocalDate startDate, LocalDate endDate, String status) {}

    private CampaignMeta getCampaignDatesAndStatus(UUID campaignId) {
        String sql = "SELECT start_date, end_date, status FROM campaigns WHERE id = :id";
        List<CampaignMeta> list = jdbc.query(sql, Map.of("id", campaignId), (rs, i) -> new CampaignMeta(
            rs.getDate("start_date").toLocalDate(),
            rs.getDate("end_date").toLocalDate(),
            rs.getString("status")
        ));
        if (list.isEmpty()) {
            throw new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND);
        }
        return list.get(0);
    }

    private void validateDraft(ShiftDraftInput draft) {
        if (draft == null) {
            throw new BusinessException("VALIDATION", "Dữ liệu ca không được để trống.", HttpStatus.BAD_REQUEST);
        }
        Map<String, Object> errors = new HashMap<>();
        if (draft.name() == null || draft.name().trim().isBlank()) {
            errors.put("name", "Tên ca không được để trống.");
        }
        if (draft.location() == null || draft.location().trim().isBlank()) {
            errors.put("location", "Địa điểm không được để trống.");
        }
        if (draft.capacity() == null || draft.capacity() <= 0) {
            errors.put("capacity", "Sức chứa phải lớn hơn 0.");
        }
        if (draft.startTime() == null || draft.startTime().isBlank()) {
            errors.put("startTime", "Thời gian bắt đầu không được để trống.");
        }
        if (draft.endTime() == null || draft.endTime().isBlank()) {
            errors.put("endTime", "Thời gian kết thúc không được để trống.");
        }
        if (draft.registrationOpenAt() == null || draft.registrationOpenAt().isBlank()) {
            errors.put("registrationOpenAt", "Thời điểm mở đăng ký không được để trống.");
        }
        if (draft.registrationCloseAt() == null || draft.registrationCloseAt().isBlank()) {
            errors.put("registrationCloseAt", "Thời điểm đóng đăng ký không được để trống.");
        }
        if (draft.transferCancelDeadline() == null || draft.transferCancelDeadline().isBlank()) {
            errors.put("transferCancelDeadline", "Hạn chót hủy/đổi ca không được để trống.");
        }

        if (!errors.isEmpty()) {
            throw new BusinessException("VALIDATION", "Kiểm tra các trường được đánh dấu.", HttpStatus.BAD_REQUEST, errors);
        }
    }

    private void validateShiftTimes(
        OffsetDateTime start,
        OffsetDateTime end,
        OffsetDateTime regOpen,
        OffsetDateTime regClose,
        OffsetDateTime cancelDeadline,
        LocalDate campStart,
        LocalDate campEnd
    ) {
        Map<String, Object> errors = new HashMap<>();

        if (!start.isBefore(end)) {
            errors.put("endTime", "Thời gian kết thúc phải sau thời gian bắt đầu.");
        }
        if (!regOpen.isBefore(regClose)) {
            errors.put("registrationCloseAt", "Thời điểm đóng đăng ký phải sau thời điểm mở đăng ký.");
        }
        if (regClose.isAfter(start)) {
            errors.put("registrationCloseAt", "Thời điểm đóng đăng ký không được sau thời gian bắt đầu ca.");
        }
        if (regOpen.isAfter(cancelDeadline)) {
            errors.put("transferCancelDeadline", "Hạn hủy/đổi ca phải sau hoặc bằng thời điểm mở đăng ký.");
        }
        if (cancelDeadline.isAfter(start)) {
            errors.put("transferCancelDeadline", "Hạn hủy/đổi ca không được sau thời gian bắt đầu ca.");
        }

        LocalDate shiftStart = start.atZoneSameInstant(VN_ZONE).toLocalDate();
        LocalDate shiftEnd = end.atZoneSameInstant(VN_ZONE).toLocalDate();

        if (shiftStart.isBefore(campStart) || shiftEnd.isAfter(campEnd)) {
            errors.put("dates", "Thời gian diễn ra ca phải nằm trong khoảng thời gian của chiến dịch (" + campStart + " đến " + campEnd + ").");
        }

        if (!errors.isEmpty()) {
            throw new BusinessException("VALIDATION", "Thời gian không hợp lệ.", HttpStatus.BAD_REQUEST, errors);
        }
    }

    private ShiftSummaryDto mapShiftRow(ResultSet rs, int i) throws SQLException {
        OffsetDateTime startTime = rs.getObject("start_time", OffsetDateTime.class);
        OffsetDateTime attendanceClosed = rs.getObject("attendance_closed_at", OffsetDateTime.class);
        OffsetDateTime dbNow = rs.getObject("db_now", OffsetDateTime.class);
        String status = rs.getString("status");

        boolean canEdit = attendanceClosed == null && !"CANCELLED".equals(status);
        boolean canCancel = "SCHEDULED".equals(status) && startTime != null && startTime.isAfter(dbNow);

        return new ShiftSummaryDto(
            rs.getString("id"),
            rs.getString("campaign_id"),
            rs.getString("activity_id"),
            rs.getString("activity_name"),
            rs.getString("name"),
            rs.getString("location"),
            startTime != null ? startTime.toString() : null,
            rs.getObject("end_time", OffsetDateTime.class) != null ? rs.getObject("end_time", OffsetDateTime.class).toString() : null,
            rs.getObject("registration_open_at", OffsetDateTime.class) != null ? rs.getObject("registration_open_at", OffsetDateTime.class).toString() : null,
            rs.getObject("registration_close_at", OffsetDateTime.class) != null ? rs.getObject("registration_close_at", OffsetDateTime.class).toString() : null,
            rs.getObject("transfer_cancel_deadline", OffsetDateTime.class) != null ? rs.getObject("transfer_cancel_deadline", OffsetDateTime.class).toString() : null,
            rs.getInt("capacity"),
            rs.getInt("confirmed_count"),
            status,
            rs.getString("cancellation_reason"),
            attendanceClosed != null ? attendanceClosed.toString() : null,
            rs.getInt("version"),
            canEdit,
            canCancel
        );
    }
}
