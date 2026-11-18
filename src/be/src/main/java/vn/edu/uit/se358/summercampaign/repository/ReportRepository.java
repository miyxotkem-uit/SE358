package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ReportRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public ReportRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * F07 · Năm chỉ số trong MỘT câu SQL (một snapshot đọc nhất quán, không ghép nhiều SELECT).
     * Mỗi CTE đếm trên tập riêng nên không có join nhân đôi số đếm. Tỷ lệ có mẫu số 0 trả value = null.
     * - uniqueVolunteers / validRegistrations: CONFIRMED thuộc ca không hủy
     * - presentCount: PRESENT hợp lệ, có thể gồm ca đang điểm danh
     * - participationRate: PRESENT / (PRESENT + ABSENT) chỉ trên ca hiện đang chốt
     * - attendanceCompletion: số ca đang chốt / số ca đã kết thúc không hủy
     */
    private static final String METRICS = """
        WITH c AS (SELECT id, code, title FROM campaigns WHERE id = :campaignId),
        s AS (SELECT id, status, end_time, attendance_closed_at FROM shifts WHERE campaign_id = :campaignId),
        r AS (SELECT r.id, r.user_id, s.attendance_closed_at
              FROM registrations r JOIN s ON s.id = r.shift_id
              WHERE r.status = 'CONFIRMED' AND s.status <> 'CANCELLED'),
        a AS (SELECT a.status, r.attendance_closed_at FROM r JOIN attendances a ON a.registration_id = r.id),
        n AS (SELECT
            (SELECT count(DISTINCT user_id) FROM r) AS unique_volunteers,
            (SELECT count(*) FROM r) AS valid_registrations,
            (SELECT count(*) FROM a WHERE status = 'PRESENT') AS present_count,
            (SELECT count(*) FROM a WHERE status = 'PRESENT' AND attendance_closed_at IS NOT NULL) AS rate_num,
            (SELECT count(*) FROM a WHERE status IN ('PRESENT','ABSENT') AND attendance_closed_at IS NOT NULL) AS rate_den,
            (SELECT count(*) FROM s WHERE status <> 'CANCELLED' AND attendance_closed_at IS NOT NULL) AS closed_shifts,
            (SELECT count(*) FROM s WHERE status <> 'CANCELLED' AND end_time <= statement_timestamp()) AS ended_shifts)
        SELECT statement_timestamp() AS data_as_of, jsonb_build_object(
            'scope', jsonb_build_object('type', 'CAMPAIGN', 'campaignId', c.id, 'campaignCode', c.code, 'campaignTitle', c.title),
            'metrics', jsonb_build_object(
                'uniqueVolunteers', n.unique_volunteers,
                'validRegistrations', n.valid_registrations,
                'presentCount', n.present_count,
                'participationRate', jsonb_build_object('numerator', n.rate_num, 'denominator', n.rate_den,
                    'percent', CASE WHEN n.rate_den = 0 THEN NULL ELSE round(100.0 * n.rate_num / n.rate_den, 1) END),
                'attendanceCompletion', jsonb_build_object('numerator', n.closed_shifts, 'denominator', n.ended_shifts,
                    'percent', CASE WHEN n.ended_shifts = 0 THEN NULL ELSE round(100.0 * n.closed_shifts / n.ended_shifts, 1) END)
            )) AS payload
        FROM c CROSS JOIN n
        """;

    public record CurrentReport(OffsetDateTime dataAsOf, String payload) {}

    public record SnapshotRow(
        UUID id, UUID campaignId, int schemaVersion, String status, OffsetDateTime dataAsOf,
        OffsetDateTime publishedAt, String withdrawalReason, int version, OffsetDateTime createdAt, String payload
    ) {}

    private static final String SNAPSHOT_COLUMNS =
        "id, campaign_id, schema_version, status, data_as_of, published_at, withdrawal_reason, version, created_at, payload::text AS payload";

    private static final RowMapper<SnapshotRow> SNAPSHOT = (rs, i) -> new SnapshotRow(
        rs.getObject("id", UUID.class),
        rs.getObject("campaign_id", UUID.class),
        rs.getInt("schema_version"),
        rs.getString("status"),
        rs.getObject("data_as_of", OffsetDateTime.class),
        rs.getObject("published_at", OffsetDateTime.class),
        rs.getString("withdrawal_reason"),
        rs.getInt("version"),
        rs.getObject("created_at", OffsetDateTime.class),
        rs.getString("payload")
    );

    public Optional<CurrentReport> current(UUID campaignId) {
        return jdbc.query(METRICS, new MapSqlParameterSource("campaignId", campaignId),
            (rs, i) -> new CurrentReport(rs.getObject("data_as_of", OffsetDateTime.class), rs.getString("payload")))
            .stream().findFirst();
    }

    /** DRAFT do server tạo: payload và data_as_of lấy từ cùng câu INSERT ... SELECT. */
    public SnapshotRow createDraft(UUID campaignId) {
        String sql = "INSERT INTO report_snapshots (campaign_id, schema_version, status, data_as_of, payload) "
            + "SELECT :campaignId, 1, 'DRAFT', m.data_as_of, m.payload FROM (" + METRICS + ") m RETURNING " + SNAPSHOT_COLUMNS;
        return jdbc.queryForObject(sql, new MapSqlParameterSource("campaignId", campaignId), SNAPSHOT);
    }

    public List<SnapshotRow> listByCampaign(UUID campaignId) {
        return jdbc.query("SELECT " + SNAPSHOT_COLUMNS + " FROM report_snapshots WHERE campaign_id = :campaignId ORDER BY created_at DESC",
            new MapSqlParameterSource("campaignId", campaignId), SNAPSHOT);
    }

    public Optional<SnapshotRow> find(UUID id) {
        return jdbc.query("SELECT " + SNAPSHOT_COLUMNS + " FROM report_snapshots WHERE id = :id",
            new MapSqlParameterSource("id", id), SNAPSHOT).stream().findFirst();
    }

    public Optional<SnapshotRow> lock(UUID id) {
        return jdbc.query("SELECT " + SNAPSHOT_COLUMNS + " FROM report_snapshots WHERE id = :id FOR UPDATE",
            new MapSqlParameterSource("id", id), SNAPSHOT).stream().findFirst();
    }

    public Optional<SnapshotRow> lockPublished(UUID campaignId) {
        return jdbc.query("SELECT " + SNAPSHOT_COLUMNS + " FROM report_snapshots WHERE campaign_id = :campaignId AND status = 'PUBLISHED' FOR UPDATE",
            new MapSqlParameterSource("campaignId", campaignId), SNAPSHOT).stream().findFirst();
    }

    public Optional<SnapshotRow> findPublished(UUID campaignId) {
        return jdbc.query("SELECT " + SNAPSHOT_COLUMNS + " FROM report_snapshots WHERE campaign_id = :campaignId AND status = 'PUBLISHED'",
            new MapSqlParameterSource("campaignId", campaignId), SNAPSHOT).stream().findFirst();
    }

    /** Khóa campaign theo thứ tự Mục 2.2 (campaign trước snapshot) và trả trạng thái hiện hành. */
    public Optional<String> lockCampaign(UUID campaignId) {
        return jdbc.query("SELECT status FROM campaigns WHERE id = :id FOR UPDATE",
            new MapSqlParameterSource("id", campaignId), (rs, i) -> rs.getString("status")).stream().findFirst();
    }

    public boolean hasClosedShift(UUID campaignId) {
        Integer n = jdbc.queryForObject("SELECT count(*) FROM shifts WHERE campaign_id = :id AND attendance_closed_at IS NOT NULL",
            new MapSqlParameterSource("id", campaignId), Integer.class);
        return n != null && n > 0;
    }

    public SnapshotRow publish(UUID id) {
        return jdbc.queryForObject("UPDATE report_snapshots SET status = 'PUBLISHED', published_at = statement_timestamp() "
            + "WHERE id = :id RETURNING " + SNAPSHOT_COLUMNS, new MapSqlParameterSource("id", id), SNAPSHOT);
    }

    public SnapshotRow withdraw(UUID id, String reason) {
        return jdbc.queryForObject("UPDATE report_snapshots SET status = 'WITHDRAWN', withdrawal_reason = :reason "
            + "WHERE id = :id RETURNING " + SNAPSHOT_COLUMNS,
            new MapSqlParameterSource("id", id).addValue("reason", reason), SNAPSHOT);
    }
}
