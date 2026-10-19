package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public class AttendanceRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public AttendanceRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record AttendanceItem(
        UUID attendanceId,
        UUID registrationId,
        UUID userId,
        String fullName,
        String email,
        String phone,
        String status,
        String reason,
        int version
    ) {}

    public List<AttendanceItem> findAttendanceByShift(UUID shiftId) {
        String sql = """
            SELECT a.id AS attendance_id, r.id AS registration_id, p.id AS user_id,
                   p.full_name, p.email, p.phone, a.status, a.reason, a.version
            FROM registrations r
            JOIN profiles p ON r.user_id = p.id
            LEFT JOIN attendances a ON r.id = a.registration_id
            WHERE r.shift_id = :shiftId AND r.status = 'CONFIRMED'
            ORDER BY p.full_name ASC
        """;

        return jdbc.query(sql, new MapSqlParameterSource("shiftId", shiftId), (rs, i) -> new AttendanceItem(
            rs.getString("attendance_id") != null ? UUID.fromString(rs.getString("attendance_id")) : null,
            UUID.fromString(rs.getString("registration_id")),
            UUID.fromString(rs.getString("user_id")),
            rs.getString("full_name"),
            rs.getString("email"),
            rs.getString("phone"),
            rs.getString("status") != null ? rs.getString("status") : "UNMARKED",
            rs.getString("reason"),
            rs.getInt("version")
        ));
    }

    public void updateAttendance(UUID regId, String status, String reason, int expectedVersion) {
        String sql = """
            UPDATE attendances
            SET status = :status,
                reason = :reason,
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE registration_id = :regId
        """;
        jdbc.update(sql, new MapSqlParameterSource()
            .addValue("regId", regId)
            .addValue("status", status)
            .addValue("reason", reason));
    }

    public void closeShiftAttendance(UUID shiftId) {
        String sql = """
            UPDATE shifts
            SET attendance_closed_at = timezone('Asia/Ho_Chi_Minh', now()),
                status = 'COMPLETED',
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE id = :shiftId
        """;
        jdbc.update(sql, new MapSqlParameterSource("shiftId", shiftId));
    }

    public void reopenShiftAttendance(UUID shiftId) {
        String sql = """
            UPDATE shifts
            SET attendance_closed_at = NULL,
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE id = :shiftId
        """;
        jdbc.update(sql, new MapSqlParameterSource("shiftId", shiftId));
    }
}
