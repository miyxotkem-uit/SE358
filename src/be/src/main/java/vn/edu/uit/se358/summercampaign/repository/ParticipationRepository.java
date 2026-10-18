package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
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
        String sql = """
            SELECT COUNT(*)
            FROM registrations r
            JOIN shifts s ON r.shift_id = s.id
            WHERE r.user_id = :userId
              AND r.status = 'CONFIRMED'
              AND (:excludeShiftId IS NULL OR s.id != :excludeShiftId)
              AND s.start_time < :end
              AND :start < s.end_time
        """;
        Integer count = jdbc.queryForObject(sql, new MapSqlParameterSource()
            .addValue("userId", userId)
            .addValue("start", start)
            .addValue("end", end)
            .addValue("excludeShiftId", excludeShiftId), Integer.class);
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
}
