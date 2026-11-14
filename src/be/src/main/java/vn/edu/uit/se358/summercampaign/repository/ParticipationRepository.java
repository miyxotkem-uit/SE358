package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ParticipationRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public ParticipationRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record RegistrationView(
        UUID id,
        UUID shiftId,
        UUID campaignId,
        String campaignTitle,
        String shiftName,
        String location,
        OffsetDateTime startTime,
        OffsetDateTime endTime,
        OffsetDateTime transferCancelDeadline,
        String status,
        String attendanceStatus,
        OffsetDateTime createdAt
    ) {}

    public List<RegistrationView> findMyRegistrations(UUID userId) {
        String sql = """
            SELECT r.id, r.shift_id, r.campaign_id, c.title AS campaign_title,
                   s.name AS shift_name, s.location, s.start_time, s.end_time,
                   s.transfer_cancel_deadline, r.status, COALESCE(a.status, 'UNMARKED') AS attendance_status,
                   r.created_at
            FROM registrations r
            JOIN shifts s ON r.shift_id = s.id
            JOIN campaigns c ON r.campaign_id = c.id
            LEFT JOIN attendances a ON r.id = a.registration_id
            WHERE r.user_id = :userId
            ORDER BY s.start_time DESC
        """;

        return jdbc.query(sql, new MapSqlParameterSource("userId", userId), (rs, i) -> new RegistrationView(
            UUID.fromString(rs.getString("id")),
            UUID.fromString(rs.getString("shift_id")),
            UUID.fromString(rs.getString("campaign_id")),
            rs.getString("campaign_title"),
            rs.getString("shift_name"),
            rs.getString("location"),
            rs.getObject("start_time", OffsetDateTime.class),
            rs.getObject("end_time", OffsetDateTime.class),
            rs.getObject("transfer_cancel_deadline", OffsetDateTime.class),
            rs.getString("status"),
            rs.getString("attendance_status"),
            rs.getObject("created_at", OffsetDateTime.class)
        ));
    }

    public boolean hasScheduleConflict(UUID userId, OffsetDateTime start, OffsetDateTime end, UUID excludeShiftId) {
        String sql = excludeShiftId == null ? """
            SELECT COUNT(*)
            FROM registrations r
            JOIN shifts s ON r.shift_id = s.id
            WHERE r.user_id = :userId
              AND r.status = 'CONFIRMED'
              AND s.status != 'CANCELLED'
              AND s.start_time < :end
              AND :start < s.end_time
        """ : """
            SELECT COUNT(*)
            FROM registrations r
            JOIN shifts s ON r.shift_id = s.id
            WHERE r.user_id = :userId
              AND r.status = 'CONFIRMED'
              AND s.status != 'CANCELLED'
              AND s.id != :excludeShiftId
              AND s.start_time < :end
              AND :start < s.end_time
        """;
        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("userId", userId)
            .addValue("start", start)
            .addValue("end", end);
        if (excludeShiftId != null) {
            params.addValue("excludeShiftId", excludeShiftId);
        }
        Integer count = jdbc.queryForObject(sql, params, Integer.class);
        return count != null && count > 0;
    }

    public void insertRegistrationAndAttendance(UUID regId, UUID shiftId, UUID campaignId, UUID userId) {
        String insertReg = """
            INSERT INTO registrations (id, shift_id, campaign_id, user_id, status, version)
            VALUES (:regId, :shiftId, :campaignId, :userId, 'CONFIRMED', 0)
        """;
        jdbc.update(insertReg, new MapSqlParameterSource()
            .addValue("regId", regId)
            .addValue("shiftId", shiftId)
            .addValue("campaignId", campaignId)
            .addValue("userId", userId));

        String insertAtt = """
            INSERT INTO attendances (id, registration_id, shift_id, user_id, status, version)
            VALUES (gen_random_uuid(), :regId, :shiftId, :userId, 'UNMARKED', 0)
        """;
        jdbc.update(insertAtt, new MapSqlParameterSource()
            .addValue("regId", regId)
            .addValue("shiftId", shiftId)
            .addValue("userId", userId));
    }

    public void cancelRegistration(UUID regId, String reason) {
        String sql = """
            UPDATE registrations
            SET status = 'CANCELLED',
                cancellation_reason = :reason,
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE id = :regId
        """;
        jdbc.update(sql, new MapSqlParameterSource()
            .addValue("regId", regId)
            .addValue("reason", reason));
    }

    public void transferRegistration(UUID oldRegId, UUID newRegId, UUID newShiftId, UUID campaignId, UUID userId) {
        String updateOld = """
            UPDATE registrations
            SET status = 'TRANSFERRED',
                transferred_to_id = :newRegId,
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE id = :oldRegId
        """;
        jdbc.update(updateOld, new MapSqlParameterSource()
            .addValue("oldRegId", oldRegId)
            .addValue("newRegId", newRegId));

        insertRegistrationAndAttendance(newRegId, newShiftId, campaignId, userId);
    }

    public OffsetDateTime getDbCurrentTime() {
        OffsetDateTime odt = jdbc.queryForObject("SELECT CURRENT_TIMESTAMP", new MapSqlParameterSource(), OffsetDateTime.class);
        return odt != null ? odt.withOffsetSameInstant(java.time.ZoneOffset.ofHours(7)) : OffsetDateTime.now(java.time.ZoneOffset.ofHours(7));
    }

    /** Số đăng ký CONFIRMED hiện tại của ca (câu lệnh riêng, thấy dữ liệu vừa commit). */
    public int countConfirmed(UUID shiftId) {
        Integer count = jdbc.queryForObject(
            "SELECT COUNT(*) FROM registrations WHERE shift_id = :shiftId AND status = 'CONFIRMED'",
            new MapSqlParameterSource("shiftId", shiftId), Integer.class);
        return count == null ? 0 : count;
    }

    public boolean isAlreadyRegistered(UUID userId, UUID shiftId) {
        String sql = "SELECT COUNT(*) FROM registrations WHERE user_id = :userId AND shift_id = :shiftId AND status = 'CONFIRMED'";
        Integer count = jdbc.queryForObject(sql, new MapSqlParameterSource().addValue("userId", userId).addValue("shiftId", shiftId), Integer.class);
        return count != null && count > 0;
    }

    public Optional<Map<String, Object>> findShiftForRegistration(UUID campaignId, UUID shiftId) {
        String sql = """
            SELECT s.id, s.campaign_id, c.title AS campaign_title, c.status AS campaign_status,
                   s.activity_id, s.name, s.location, s.start_time, s.end_time,
                   s.registration_open_at, s.registration_close_at, s.transfer_cancel_deadline,
                   s.capacity, s.status AS shift_status, s.version,
                   (SELECT COUNT(*) FROM registrations r WHERE r.shift_id = s.id AND r.status = 'CONFIRMED') AS confirmed_count,
                   CURRENT_TIMESTAMP AS as_of
            FROM shifts s
            JOIN campaigns c ON s.campaign_id = c.id
            WHERE s.id = :shiftId AND s.campaign_id = :campaignId AND c.status IN ('PUBLISHED', 'CLOSED')
        """;
        List<Map<String, Object>> list = jdbc.query(sql, new MapSqlParameterSource()
            .addValue("shiftId", shiftId)
            .addValue("campaignId", campaignId), (rs, i) -> {
            Map<String, Object> m = new java.util.LinkedHashMap<>();
            m.put("id", UUID.fromString(rs.getString("id")));
            m.put("campaign_id", UUID.fromString(rs.getString("campaign_id")));
            m.put("campaign_title", rs.getString("campaign_title"));
            m.put("campaign_status", rs.getString("campaign_status"));
            m.put("activity_id", rs.getString("activity_id") != null ? UUID.fromString(rs.getString("activity_id")) : null);
            m.put("name", rs.getString("name"));
            m.put("location", rs.getString("location"));
            m.put("start_time", rs.getObject("start_time", OffsetDateTime.class));
            m.put("end_time", rs.getObject("end_time", OffsetDateTime.class));
            m.put("registration_open_at", rs.getObject("registration_open_at", OffsetDateTime.class));
            m.put("registration_close_at", rs.getObject("registration_close_at", OffsetDateTime.class));
            m.put("transfer_cancel_deadline", rs.getObject("transfer_cancel_deadline", OffsetDateTime.class));
            m.put("capacity", rs.getInt("capacity"));
            m.put("shift_status", rs.getString("shift_status"));
            m.put("version", rs.getInt("version"));
            m.put("confirmed_count", rs.getInt("confirmed_count"));
            m.put("as_of", rs.getObject("as_of", OffsetDateTime.class));
            return m;
        });
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public Optional<Map<String, Object>> findOwnRegistration(UUID shiftId, UUID userId) {
        String sql = """
            SELECT id, campaign_id, shift_id, status, created_at
            FROM registrations
            WHERE shift_id = :shiftId AND user_id = :userId AND status = 'CONFIRMED'
            LIMIT 1
        """;
        List<Map<String, Object>> list = jdbc.query(sql, new MapSqlParameterSource()
            .addValue("shiftId", shiftId)
            .addValue("userId", userId), (rs, i) -> {
            Map<String, Object> m = new java.util.LinkedHashMap<>();
            m.put("id", UUID.fromString(rs.getString("id")));
            m.put("campaign_id", UUID.fromString(rs.getString("campaign_id")));
            m.put("shift_id", UUID.fromString(rs.getString("shift_id")));
            m.put("status", rs.getString("status"));
            m.put("created_at", rs.getObject("created_at", OffsetDateTime.class));
            return m;
        });
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public Optional<Map<String, Object>> findRequestRecord(UUID actorId, String requestKey) {
        String sql = """
            SELECT payload_hash, response_status, response_body::text AS body
            FROM request_records
            WHERE actor_id = :actorId AND request_key = :requestKey AND action_type = 'HM6_REGISTER'
        """;
        List<Map<String, Object>> list = jdbc.queryForList(sql, new MapSqlParameterSource()
            .addValue("actorId", actorId)
            .addValue("requestKey", requestKey));
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public void insertRequestRecord(UUID actorId, String requestKey, String actionType, UUID targetId, String payloadHash, int responseStatus, String responseBodyJson) {
        String sql = """
            INSERT INTO request_records (actor_id, request_key, action_type, target_id, payload_hash, response_status, response_body)
            VALUES (:actorId, :requestKey, :actionType, :targetId, :payloadHash, :responseStatus, :responseBody::jsonb)
            ON CONFLICT (actor_id, request_key) DO NOTHING
        """;
        jdbc.update(sql, new MapSqlParameterSource()
            .addValue("actorId", actorId)
            .addValue("requestKey", requestKey)
            .addValue("actionType", actionType)
            .addValue("targetId", targetId)
            .addValue("payloadHash", payloadHash)
            .addValue("responseStatus", responseStatus)
            .addValue("responseBody", responseBodyJson));
    }
}
