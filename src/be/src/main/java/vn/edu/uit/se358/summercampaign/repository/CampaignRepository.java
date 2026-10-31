package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class CampaignRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public CampaignRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record CampaignSummary(
        UUID id,
        String code,
        String title,
        String description,
        String location,
        LocalDate startDate,
        LocalDate endDate,
        String status,
        int totalShifts,
        int totalCapacity,
        int confirmedRegistrations,
        int remainingSlots
    ) {}

    public record ShiftDetail(
        UUID id,
        UUID campaignId,
        UUID activityId,
        String name,
        String location,
        OffsetDateTime startTime,
        OffsetDateTime endTime,
        OffsetDateTime registrationOpenAt,
        OffsetDateTime registrationCloseAt,
        OffsetDateTime transferCancelDeadline,
        int capacity,
        int confirmedCount,
        int remainingSlots,
        String status,
        int version
    ) {}

    public List<CampaignSummary> findPublicCampaigns(LocalDate fromDate, LocalDate toDate, Boolean hasSlots) {
        StringBuilder sql = new StringBuilder("""
            SELECT c.id, c.code, c.title, c.description, c.location, c.start_date, c.end_date, c.status,
                   COUNT(DISTINCT s.id) AS total_shifts,
                   COALESCE(SUM(s.capacity), 0) AS total_capacity,
                   COUNT(r.id) FILTER (WHERE r.status = 'CONFIRMED') AS confirmed_count,
                   (COALESCE(SUM(s.capacity), 0) - COUNT(r.id) FILTER (WHERE r.status = 'CONFIRMED')) AS remaining_slots
            FROM campaigns c
            LEFT JOIN shifts s ON c.id = s.campaign_id AND s.status != 'CANCELLED'
            LEFT JOIN registrations r ON s.id = r.shift_id AND r.status = 'CONFIRMED'
            WHERE c.status IN ('PUBLISHED', 'CLOSED')
        """);

        MapSqlParameterSource params = new MapSqlParameterSource();
        if (fromDate != null) {
            sql.append(" AND c.start_date >= :fromDate");
            params.addValue("fromDate", fromDate);
        }
        if (toDate != null) {
            sql.append(" AND c.end_date <= :toDate");
            params.addValue("toDate", toDate);
        }

        sql.append(" GROUP BY c.id, c.code, c.title, c.description, c.location, c.start_date, c.end_date, c.status");

        if (Boolean.TRUE.equals(hasSlots)) {
            sql.append(" HAVING (COALESCE(SUM(s.capacity), 0) - COUNT(r.id) FILTER (WHERE r.status = 'CONFIRMED')) > 0");
        }

        sql.append(" ORDER BY c.start_date ASC");

        return jdbc.query(sql.toString(), params, (rs, i) -> new CampaignSummary(
            UUID.fromString(rs.getString("id")),
            rs.getString("code"),
            rs.getString("title"),
            rs.getString("description"),
            rs.getString("location"),
            rs.getDate("start_date").toLocalDate(),
            rs.getDate("end_date").toLocalDate(),
            rs.getString("status"),
            rs.getInt("total_shifts"),
            rs.getInt("total_capacity"),
            rs.getInt("confirmed_count"),
            Math.max(0, rs.getInt("remaining_slots"))
        ));
    }

    public List<ShiftDetail> findShiftsByCampaign(UUID campaignId) {
        String sql = """
            SELECT s.id, s.campaign_id, s.activity_id, s.name, s.location, 
                   s.start_time, s.end_time, s.registration_open_at, s.registration_close_at, 
                   s.transfer_cancel_deadline, s.capacity, s.status, s.version,
                   COUNT(r.id) FILTER (WHERE r.status = 'CONFIRMED') AS confirmed_count
            FROM shifts s
            LEFT JOIN registrations r ON s.id = r.shift_id AND r.status = 'CONFIRMED'
            WHERE s.campaign_id = :campaignId
            GROUP BY s.id, s.campaign_id, s.activity_id, s.name, s.location, 
                     s.start_time, s.end_time, s.registration_open_at, s.registration_close_at, 
                     s.transfer_cancel_deadline, s.capacity, s.status, s.version
            ORDER BY s.start_time ASC
        """;

        return jdbc.query(sql, new MapSqlParameterSource("campaignId", campaignId), (rs, i) -> {
            int cap = rs.getInt("capacity");
            int conf = rs.getInt("confirmed_count");
            return new ShiftDetail(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("campaign_id")),
                rs.getString("activity_id") != null ? UUID.fromString(rs.getString("activity_id")) : null,
                rs.getString("name"),
                rs.getString("location"),
                rs.getObject("start_time", OffsetDateTime.class),
                rs.getObject("end_time", OffsetDateTime.class),
                rs.getObject("registration_open_at", OffsetDateTime.class),
                rs.getObject("registration_close_at", OffsetDateTime.class),
                rs.getObject("transfer_cancel_deadline", OffsetDateTime.class),
                cap,
                conf,
                Math.max(0, cap - conf),
                rs.getString("status"),
                rs.getInt("version")
            );
        });
    }

    public Optional<ShiftDetail> findShiftByIdForUpdate(UUID shiftId) {
        String sql = """
            SELECT s.id, s.campaign_id, s.activity_id, s.name, s.location, 
                   s.start_time, s.end_time, s.registration_open_at, s.registration_close_at, 
                   s.transfer_cancel_deadline, s.capacity, s.status, s.version,
                   (SELECT COUNT(*) FROM registrations r WHERE r.shift_id = s.id AND r.status = 'CONFIRMED') AS confirmed_count
            FROM shifts s
            WHERE s.id = :shiftId
            FOR UPDATE
        """;

        List<ShiftDetail> list = jdbc.query(sql, new MapSqlParameterSource("shiftId", shiftId), (rs, i) -> {
            int cap = rs.getInt("capacity");
            int conf = rs.getInt("confirmed_count");
            return new ShiftDetail(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("campaign_id")),
                rs.getString("activity_id") != null ? UUID.fromString(rs.getString("activity_id")) : null,
                rs.getString("name"),
                rs.getString("location"),
                rs.getObject("start_time", OffsetDateTime.class),
                rs.getObject("end_time", OffsetDateTime.class),
                rs.getObject("registration_open_at", OffsetDateTime.class),
                rs.getObject("registration_close_at", OffsetDateTime.class),
                rs.getObject("transfer_cancel_deadline", OffsetDateTime.class),
                cap,
                conf,
                Math.max(0, cap - conf),
                rs.getString("status"),
                rs.getInt("version")
            );
        });

        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }
}
