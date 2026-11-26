package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** F06 · HM9: truy vấn & khóa dòng điểm danh theo đúng trật tự khóa của schema V4/V5. */
@Repository
public class AttendanceRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public AttendanceRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record ShiftMeta(
        UUID id,
        UUID campaignId,
        String name,
        OffsetDateTime startTime,
        OffsetDateTime endTime,
        String status,
        OffsetDateTime attendanceClosedAt,
        int version
    ) {}

    public record ShiftWithServerTime(ShiftMeta shift, OffsetDateTime serverTime) {}

    public record RegistrationMeta(
        UUID id,
        UUID shiftId,
        UUID campaignId,
        UUID userId,
        String status,
        int version
    ) {}

    public record AttendanceRecord(
        UUID id,
        UUID registrationId,
        UUID shiftId,
        UUID userId,
        String status,
        String reason,
        int version
    ) {}

    public record AttendanceItemRow(
        UUID registrationId,
        String volunteerName,
        String email,
        String status,
        String reason,
        Integer version,
        boolean missing
    ) {}

    public record IncompleteCounts(
        int totalConfirmed,
        int presentCount,
        int absentCount,
        int unmarkedCount,
        int missingCount,
        int incompleteCount
    ) {}

    public record StoredReceipt(
        String payloadHash,
        int responseStatus,
        String responseBody
    ) {}

    private static final String SHIFT_COLUMNS =
        "id, campaign_id, name, start_time, end_time, status, attendance_closed_at, version";

    private static final RowMapper<ShiftMeta> SHIFT_MAPPER = (rs, rowNum) -> new ShiftMeta(
        rs.getObject("id", UUID.class),
        rs.getObject("campaign_id", UUID.class),
        rs.getString("name"),
        rs.getObject("start_time", OffsetDateTime.class),
        rs.getObject("end_time", OffsetDateTime.class),
        rs.getString("status"),
        rs.getObject("attendance_closed_at", OffsetDateTime.class),
        rs.getInt("version")
    );

    private static final String ATTENDANCE_COLUMNS =
        "id, registration_id, shift_id, user_id, status, reason, version";

    private static final RowMapper<AttendanceRecord> ATTENDANCE_MAPPER = (rs, rowNum) -> new AttendanceRecord(
        rs.getObject("id", UUID.class),
        rs.getObject("registration_id", UUID.class),
        rs.getObject("shift_id", UUID.class),
        rs.getObject("user_id", UUID.class),
        rs.getString("status"),
        rs.getString("reason"),
        rs.getInt("version")
    );

    public Optional<ShiftWithServerTime> findShiftWithServerTime(UUID shiftId) {
        String sql = "SELECT " + SHIFT_COLUMNS + ", clock_timestamp() AS server_time FROM shifts WHERE id = :shiftId";
        return jdbc.query(sql, new MapSqlParameterSource("shiftId", shiftId), (rs, rowNum) ->
            new ShiftWithServerTime(
                SHIFT_MAPPER.mapRow(rs, rowNum),
                rs.getObject("server_time", OffsetDateTime.class)
            )
        ).stream().findFirst();
    }

    public Optional<ShiftMeta> findShift(UUID shiftId) {
        String sql = "SELECT " + SHIFT_COLUMNS + " FROM shifts WHERE id = :shiftId";
        return jdbc.query(sql, new MapSqlParameterSource("shiftId", shiftId), SHIFT_MAPPER)
            .stream().findFirst();
    }

    public Optional<ShiftMeta> lockShift(UUID shiftId) {
        String sql = "SELECT " + SHIFT_COLUMNS + " FROM shifts WHERE id = :shiftId FOR UPDATE";
        return jdbc.query(sql, new MapSqlParameterSource("shiftId", shiftId), SHIFT_MAPPER)
            .stream().findFirst();
    }

    public Optional<RegistrationMeta> findRegistration(UUID registrationId) {
        return queryRegistration(registrationId, false);
    }

    public Optional<RegistrationMeta> lockRegistration(UUID registrationId) {
        return queryRegistration(registrationId, true);
    }

    private Optional<RegistrationMeta> queryRegistration(UUID registrationId, boolean lock) {
        String sql = "SELECT id, shift_id, campaign_id, user_id, status, version FROM registrations WHERE id = :registrationId"
            + (lock ? " FOR UPDATE" : "");
        return jdbc.query(sql, new MapSqlParameterSource("registrationId", registrationId), (rs, rowNum) ->
            new RegistrationMeta(
                rs.getObject("id", UUID.class),
                rs.getObject("shift_id", UUID.class),
                rs.getObject("campaign_id", UUID.class),
                rs.getObject("user_id", UUID.class),
                rs.getString("status"),
                rs.getInt("version")
            )
        ).stream().findFirst();
    }

    public List<AttendanceItemRow> findAttendanceByShift(UUID shiftId) {
        String sql = """
            SELECT r.id AS registration_id,
                   p.full_name AS volunteer_name,
                   p.email AS email,
                   COALESCE(a.status, 'UNMARKED') AS status,
                   a.reason AS reason,
                   a.version AS version,
                   (a.id IS NULL) AS missing
            FROM registrations r
            JOIN profiles p ON p.id = r.user_id
            LEFT JOIN attendances a ON a.registration_id = r.id
            WHERE r.shift_id = :shiftId AND r.status = 'CONFIRMED'
            ORDER BY lower(p.full_name), r.created_at, r.id
            """;
        return jdbc.query(sql, new MapSqlParameterSource("shiftId", shiftId), (rs, rowNum) -> {
            boolean missing = rs.getBoolean("missing");
            Integer version = rs.getObject("version", Integer.class);
            return new AttendanceItemRow(
                rs.getObject("registration_id", UUID.class),
                rs.getString("volunteer_name"),
                rs.getString("email"),
                missing ? "UNMARKED" : rs.getString("status"),
                missing ? null : rs.getString("reason"),
                missing ? null : version,
                missing
            );
        });
    }

    public Optional<AttendanceItemRow> findAttendanceItemByRegistration(UUID registrationId) {
        String sql = """
            SELECT r.id AS registration_id,
                   p.full_name AS volunteer_name,
                   p.email AS email,
                   COALESCE(a.status, 'UNMARKED') AS status,
                   a.reason AS reason,
                   a.version AS version,
                   (a.id IS NULL) AS missing
            FROM registrations r
            JOIN profiles p ON p.id = r.user_id
            LEFT JOIN attendances a ON a.registration_id = r.id
            WHERE r.id = :registrationId
            """;
        return jdbc.query(sql, new MapSqlParameterSource("registrationId", registrationId), (rs, rowNum) -> {
            boolean missing = rs.getBoolean("missing");
            Integer version = rs.getObject("version", Integer.class);
            return new AttendanceItemRow(
                rs.getObject("registration_id", UUID.class),
                rs.getString("volunteer_name"),
                rs.getString("email"),
                missing ? "UNMARKED" : rs.getString("status"),
                missing ? null : rs.getString("reason"),
                missing ? null : version,
                missing
            );
        }).stream().findFirst();
    }

    public Optional<AttendanceRecord> lockAttendanceByRegistration(UUID registrationId) {
        String sql = "SELECT " + ATTENDANCE_COLUMNS + " FROM attendances WHERE registration_id = :registrationId FOR UPDATE";
        return jdbc.query(sql, new MapSqlParameterSource("registrationId", registrationId), ATTENDANCE_MAPPER)
            .stream().findFirst();
    }

    public void lockProfilesInOrder(Collection<UUID> profileIds) {
        List<UUID> sorted = profileIds.stream().distinct().sorted().toList();
        if (sorted.isEmpty()) {
            return;
        }
        jdbc.query("SELECT id FROM profiles WHERE id IN (:ids) ORDER BY id FOR SHARE",
            new MapSqlParameterSource("ids", sorted), (rs, rowNum) -> rs.getObject("id", UUID.class));
    }

    public Optional<String> lockCampaign(UUID campaignId) {
        return jdbc.query("SELECT status FROM campaigns WHERE id = :campaignId FOR SHARE",
            new MapSqlParameterSource("campaignId", campaignId),
            (rs, rowNum) -> rs.getString("status")).stream().findFirst();
    }

    public OffsetDateTime dbNow() {
        return jdbc.queryForObject("SELECT clock_timestamp()", new MapSqlParameterSource(), OffsetDateTime.class);
    }

    /** Trigger touch_attendances (V4) tự tăng version := OLD.version + 1 nên không cộng tay trong SET. */
    public Optional<AttendanceRecord> updateAttendance(UUID registrationId, int expectedVersion, String status, String reason) {
        String sql = """
            UPDATE attendances
            SET status = :status,
                reason = :reason
            WHERE registration_id = :registrationId AND version = :expectedVersion
            RETURNING\s""" + ATTENDANCE_COLUMNS;
        var params = new MapSqlParameterSource("registrationId", registrationId)
            .addValue("expectedVersion", expectedVersion)
            .addValue("status", status)
            .addValue("reason", reason, Types.VARCHAR);
        return jdbc.query(sql, params, ATTENDANCE_MAPPER).stream().findFirst();
    }

    /** Tự phục hồi hàng attendances bị thiếu cho đăng ký CONFIRMED (AC01). */
    public Optional<AttendanceRecord> insertMissingAttendance(UUID registrationId, UUID shiftId, UUID userId, String status, String reason) {
        String sql = """
            INSERT INTO attendances (registration_id, shift_id, user_id, status, reason)
            VALUES (:registrationId, :shiftId, :userId, :status, :reason)
            ON CONFLICT (registration_id) DO NOTHING
            RETURNING\s""" + ATTENDANCE_COLUMNS;
        var params = new MapSqlParameterSource("registrationId", registrationId)
            .addValue("shiftId", shiftId)
            .addValue("userId", userId)
            .addValue("status", status)
            .addValue("reason", reason, Types.VARCHAR);
        return jdbc.query(sql, params, ATTENDANCE_MAPPER).stream().findFirst();
    }

    public IncompleteCounts countShiftAttendanceProgress(UUID shiftId) {
        String sql = """
            SELECT count(*) AS total_confirmed,
                   count(*) FILTER (WHERE a.id IS NOT NULL AND a.status = 'PRESENT') AS present_count,
                   count(*) FILTER (WHERE a.id IS NOT NULL AND a.status = 'ABSENT') AS absent_count,
                   count(*) FILTER (WHERE a.id IS NOT NULL AND a.status = 'UNMARKED') AS unmarked_count,
                   count(*) FILTER (WHERE a.id IS NULL) AS missing_count,
                   count(*) FILTER (WHERE a.id IS NULL OR a.status = 'UNMARKED') AS incomplete_count
            FROM registrations r
            LEFT JOIN attendances a ON a.registration_id = r.id
            WHERE r.shift_id = :shiftId AND r.status = 'CONFIRMED'
            """;
        return jdbc.queryForObject(sql, new MapSqlParameterSource("shiftId", shiftId), (rs, rowNum) ->
            new IncompleteCounts(
                rs.getInt("total_confirmed"),
                rs.getInt("present_count"),
                rs.getInt("absent_count"),
                rs.getInt("unmarked_count"),
                rs.getInt("missing_count"),
                rs.getInt("incomplete_count")
            ));
    }

    public Optional<ShiftMeta> closeShiftAttendance(UUID shiftId, int expectedVersion) {
        String sql = """
            UPDATE shifts
            SET attendance_closed_at = clock_timestamp(),
                status = 'COMPLETED'
            WHERE id = :shiftId AND version = :expectedVersion AND attendance_closed_at IS NULL
            RETURNING\s""" + SHIFT_COLUMNS;
        var params = new MapSqlParameterSource("shiftId", shiftId)
            .addValue("expectedVersion", expectedVersion);
        return jdbc.query(sql, params, SHIFT_MAPPER).stream().findFirst();
    }

    /** V5 guard_shift_write cấm đổi status khi OLD.attendance_closed_at IS NOT NULL: chỉ xóa attendance_closed_at, giữ COMPLETED. */
    public Optional<ShiftMeta> reopenShiftAttendance(UUID shiftId, int expectedVersion) {
        String sql = """
            UPDATE shifts
            SET attendance_closed_at = NULL
            WHERE id = :shiftId AND version = :expectedVersion AND attendance_closed_at IS NOT NULL
            RETURNING\s""" + SHIFT_COLUMNS;
        var params = new MapSqlParameterSource("shiftId", shiftId)
            .addValue("expectedVersion", expectedVersion);
        return jdbc.query(sql, params, SHIFT_MAPPER).stream().findFirst();
    }

    public void acquireIdempotencyLock(UUID actorId, String requestKey) {
        jdbc.queryForList("SELECT pg_advisory_xact_lock(hashtextextended(:lockKey, 0))",
            new MapSqlParameterSource("lockKey", actorId + "|" + requestKey));
    }

    public Optional<StoredReceipt> findRequestRecord(UUID actorId, String requestKey) {
        String sql = """
            SELECT payload_hash, response_status, response_body::text AS response_body
            FROM request_records
            WHERE actor_id = :actorId AND request_key = :requestKey
            """;
        return jdbc.query(sql, new MapSqlParameterSource("actorId", actorId).addValue("requestKey", requestKey),
            (rs, rowNum) -> new StoredReceipt(
                rs.getString("payload_hash"),
                rs.getInt("response_status"),
                rs.getString("response_body")
            )).stream().findFirst();
    }

    public void insertRequestRecord(UUID actorId, String requestKey, String actionType, UUID targetId,
                                    String payloadHash, int responseStatus, String responseBodyJson) {
        String sql = """
            INSERT INTO request_records (actor_id, request_key, action_type, target_id, payload_hash, response_status, response_body)
            VALUES (:actorId, :requestKey, :actionType, :targetId, :payloadHash, :responseStatus, :responseBody::jsonb)
            """;
        var params = new MapSqlParameterSource("actorId", actorId)
            .addValue("requestKey", requestKey)
            .addValue("actionType", actionType)
            .addValue("targetId", targetId)
            .addValue("payloadHash", payloadHash)
            .addValue("responseStatus", responseStatus)
            .addValue("responseBody", responseBodyJson);
        jdbc.update(sql, params);
    }

    public void insertAuditLog(UUID actorId, String action, String targetType, UUID targetId, String detailsJson) {
        String sql = """
            INSERT INTO audit_logs (actor_id, action, target_type, target_id, details)
            VALUES (:actorId, :action, :targetType, :targetId, :details::jsonb)
            """;
        var params = new MapSqlParameterSource("actorId", actorId)
            .addValue("action", action)
            .addValue("targetType", targetType)
            .addValue("targetId", targetId)
            .addValue("details", detailsJson);
        jdbc.update(sql, params);
    }
}
