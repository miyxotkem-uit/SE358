package vn.edu.uit.se358.summercampaign.service;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.security.AccessService;

@Service
public class CoordinatorRegistrationsService {
    private static final int EXPORT_LIMIT = 200;
    private final NamedParameterJdbcTemplate jdbc;
    private final AccessService access;

    public CoordinatorRegistrationsService(NamedParameterJdbcTemplate jdbc, AccessService access) {
        this.jdbc = jdbc;
        this.access = access;
    }

    public record RegistrationRow(UUID registrationId, UUID shiftId, String shiftName,
            OffsetDateTime shiftStartTime, OffsetDateTime shiftEndTime, String volunteerName,
            String email, String phone, String status, OffsetDateTime registeredAt) {}
    public record RegistrationList(UUID campaignId, UUID shiftId, OffsetDateTime dataAsOf,
            long total, int limit, List<RegistrationRow> items) {}

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public RegistrationList list(UUID campaignId, UUID shiftId) {
        access.campaign(campaignId);
        var params = new MapSqlParameterSource("campaign", campaignId).addValue("shift", shiftId);
        String scopeQuery = shiftId == null
                ? "SELECT EXISTS(SELECT 1 FROM campaigns WHERE id=:campaign)"
                : "SELECT EXISTS(SELECT 1 FROM shifts WHERE campaign_id=:campaign AND id=:shift)";
        if (!Boolean.TRUE.equals(jdbc.queryForObject(scopeQuery, params, Boolean.class))) {
            throw new BusinessException("NOT_FOUND", "Không tìm thấy phạm vi đăng ký.", HttpStatus.NOT_FOUND);
        }
        String scope = " WHERE r.campaign_id=:campaign" + (shiftId == null ? "" : " AND r.shift_id=:shift");
        long total = jdbc.queryForObject("SELECT count(*) FROM registrations r" + scope, params, Long.class);
        if (total > EXPORT_LIMIT) {
            throw new BusinessException("EXPORT_LIMIT_EXCEEDED", "Hãy thu hẹp phạm vi xuất theo ca.",
                    HttpStatus.CONFLICT, Map.of("total", total, "limit", EXPORT_LIMIT));
        }
        var asOf = jdbc.queryForObject("SELECT transaction_timestamp()", params, OffsetDateTime.class);
        var items = jdbc.query("""
                SELECT r.id, s.id, s.name, s.start_time, s.end_time, p.full_name,
                       p.email, p.phone, r.status, r.created_at
                FROM registrations r
                JOIN shifts s ON s.id=r.shift_id
                JOIN profiles p ON p.id=r.user_id
                """ + scope + " ORDER BY s.start_time, s.id, r.created_at, r.id", params,
                (rs, n) -> new RegistrationRow(rs.getObject(1, UUID.class), rs.getObject(2, UUID.class),
                        rs.getString(3), rs.getObject(4, OffsetDateTime.class), rs.getObject(5, OffsetDateTime.class),
                        rs.getString(6), rs.getString(7), rs.getString(8), rs.getString(9),
                        rs.getObject(10, OffsetDateTime.class)));
        return new RegistrationList(campaignId, shiftId, asOf, total, EXPORT_LIMIT, items);
    }
}
