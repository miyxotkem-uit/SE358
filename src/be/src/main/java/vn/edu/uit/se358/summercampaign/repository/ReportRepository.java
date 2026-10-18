package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ReportRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public ReportRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record CampaignReportMetrics(
        UUID campaignId,
        int uniqueVolunteers,
        int totalValidRegistrations,
        int presentCount,
        int absentCount,
        double attendanceRate,
        int completedShifts,
        int totalShifts
    ) {}

    public CampaignReportMetrics calculateMetrics(UUID campaignId) {
        String sql = """
            SELECT 
                COUNT(DISTINCT r.user_id) FILTER (WHERE r.status = 'CONFIRMED' AND s.status != 'CANCELLED') AS unique_volunteers,
                COUNT(r.id) FILTER (WHERE r.status = 'CONFIRMED' AND s.status != 'CANCELLED') AS valid_registrations,
                COUNT(a.id) FILTER (WHERE a.status = 'PRESENT' AND s.attendance_closed_at IS NOT NULL) AS present_count,
                COUNT(a.id) FILTER (WHERE a.status = 'ABSENT' AND s.attendance_closed_at IS NOT NULL) AS absent_count,
                COUNT(DISTINCT s.id) FILTER (WHERE s.attendance_closed_at IS NOT NULL) AS completed_shifts,
                COUNT(DISTINCT s.id) FILTER (WHERE s.status != 'CANCELLED') AS total_shifts
            FROM campaigns c
            LEFT JOIN shifts s ON c.id = s.campaign_id
            LEFT JOIN registrations r ON s.id = r.shift_id
            LEFT JOIN attendances a ON r.id = a.registration_id
            WHERE c.id = :campaignId
        """;

        return jdbc.queryForObject(sql, new MapSqlParameterSource("campaignId", campaignId), (rs, i) -> {
            int pres = rs.getInt("present_count");
            int abs = rs.getInt("absent_count");
            double rate = (pres + abs) > 0 ? ((double) pres / (pres + abs)) * 100.0 : 0.0;

            return new CampaignReportMetrics(
                campaignId,
                rs.getInt("unique_volunteers"),
                rs.getInt("valid_registrations"),
                pres,
                abs,
                Math.round(rate * 10.0) / 10.0,
                rs.getInt("completed_shifts"),
                rs.getInt("total_shifts")
            );
        });
    }

    public Optional<Map<String, Object>> findPublishedReport(UUID campaignId) {
        String sql = """
            SELECT payload
            FROM report_snapshots
            WHERE campaign_id = :campaignId AND status = 'PUBLISHED'
            ORDER BY published_at DESC
            LIMIT 1
        """;
        var list = jdbc.query(sql, new MapSqlParameterSource("campaignId", campaignId), (rs, i) -> rs.getString("payload"));
        if (list.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(Map.of("raw", list.get(0)));
    }
}
