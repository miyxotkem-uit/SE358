package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.*;

@Repository
public class CampaignRepository {
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private final NamedParameterJdbcTemplate jdbc;

    public CampaignRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record CampaignSummary(
        UUID id,
        String code,
        String title,
        String summary,
        String description,
        String location,
        LocalDate startDate,
        LocalDate endDate,
        String status,
        int totalShifts,
        int totalCapacity,
        int confirmedRegistrations,
        int remainingSlots,
        String categoryLabel,
        Map<String, Object> images,
        int version,
        String imageUpdatedAt
    ) {}

    public record ShiftAvailability(
        boolean allowed,
        String code,
        String label,
        String reason
    ) {}

    public record ShiftPublicView(
        UUID id,
        UUID campaignId,
        UUID activityId,
        String title,
        OffsetDateTime startsAt,
        OffsetDateTime endsAt,
        String meetingPoint,
        int capacity,
        int registeredCount,
        String status,
        OffsetDateTime registrationOpensAt,
        OffsetDateTime registrationClosesAt,
        OffsetDateTime transferCancelDeadline,
        int version,
        ShiftAvailability availability
    ) {}

    public record ActivityView(
        UUID id,
        String label
    ) {}

    public record CampaignPublicDetail(
        CampaignSummary campaign,
        String tagline,
        Map<String, Object> story,
        String audience,
        List<String> tags,
        List<String> preparation,
        List<ActivityView> activities,
        List<ShiftPublicView> shifts,
        OffsetDateTime serverTime
    ) {}

    public record PageResponse<T>(
        List<T> items,
        int page,
        int pageSize,
        long totalItems,
        int totalPages,
        OffsetDateTime serverTime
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

    /**
     * F03 / HM5: Tra cứu danh sách chiến dịch công khai kèm tìm kiếm, lọc ngày, lọc chỗ trống, phân trang và sắp xếp.
     */
    public PageResponse<CampaignSummary> findPublicCampaignsPaged(
        String q,
        LocalDate fromDate,
        LocalDate toDate,
        Boolean hasSlots,
        String sort,
        int page,
        int size
    ) {
        StringBuilder whereSql = new StringBuilder(" WHERE c.status IN ('PUBLISHED', 'CLOSED')");
        MapSqlParameterSource params = new MapSqlParameterSource();

        if (q != null && !q.trim().isEmpty()) {
            whereSql.append(" AND (c.title ILIKE :q OR c.code ILIKE :q OR c.location ILIKE :q)");
            params.addValue("q", "%" + q.trim() + "%");
        }
        if (fromDate != null) {
            whereSql.append(" AND c.end_date >= :fromDate");
            params.addValue("fromDate", fromDate);
        }
        if (toDate != null) {
            whereSql.append(" AND c.start_date <= :toDate");
            params.addValue("toDate", toDate);
        }

        StringBuilder havingSql = new StringBuilder();
        if (Boolean.TRUE.equals(hasSlots)) {
            havingSql.append(" HAVING (COALESCE(SUM(s.capacity), 0) - COALESCE(SUM(s.confirmed), 0)) > 0");
        }

        // 1. Tính tổng số items phù hợp điều kiện
        String countSql = """
            SELECT COUNT(*) FROM (
                SELECT c.id
                FROM campaigns c
                LEFT JOIN (
                    -- Đếm đăng ký theo từng ca trước khi cộng lên chiến dịch, tránh SUM(capacity) bị nhân theo số đăng ký.
                    SELECT sh.id, sh.campaign_id, sh.capacity,
                           (SELECT COUNT(*) FROM registrations r WHERE r.shift_id = sh.id AND r.status = 'CONFIRMED') AS confirmed
                    FROM shifts sh WHERE sh.status != 'CANCELLED'
                ) s ON c.id = s.campaign_id
        """ + whereSql + """
                GROUP BY c.id
        """ + havingSql + """
            ) AS matched_campaigns
        """;

        Long totalItems = jdbc.queryForObject(countSql, params, Long.class);
        if (totalItems == null) totalItems = 0L;

        int totalPages = size > 0 ? (int) Math.ceil((double) totalItems / size) : 0;
        int offset = Math.max(0, (page - 1) * size);

        // 2. Sắp xếp an toàn
        String orderDirection = (sort != null && sort.equalsIgnoreCase("start-desc")) ? "DESC" : "ASC";
        String orderSql = " ORDER BY c.start_date " + orderDirection + ", c.id ASC";

        // 3. Truy vấn danh sách có phân trang
        String querySql = """
            SELECT c.id, c.code, c.title, c.description, c.location, c.start_date, c.end_date, c.status, c.version,
                   (SELECT ci.updated_at::text FROM campaign_images ci WHERE ci.campaign_id = c.id) AS image_updated_at,
                   COUNT(DISTINCT s.id) AS total_shifts,
                   COALESCE(SUM(s.capacity), 0) AS total_capacity,
                   COALESCE(SUM(s.confirmed), 0) AS confirmed_count,
                   (COALESCE(SUM(s.capacity), 0) - COALESCE(SUM(s.confirmed), 0)) AS remaining_slots,
                   (""" + RECEIVING_SHIFTS_SQL + """
                   ) AS receiving_shifts
            FROM campaigns c
            LEFT JOIN (
                -- Đếm đăng ký theo từng ca trước khi cộng lên chiến dịch, tránh SUM(capacity) bị nhân theo số đăng ký.
                SELECT sh.id, sh.campaign_id, sh.capacity,
                       (SELECT COUNT(*) FROM registrations r WHERE r.shift_id = sh.id AND r.status = 'CONFIRMED') AS confirmed
                FROM shifts sh WHERE sh.status != 'CANCELLED'
            ) s ON c.id = s.campaign_id
        """ + whereSql + """
            GROUP BY c.id, c.code, c.title, c.description, c.location, c.start_date, c.end_date, c.status, c.version
        """ + havingSql + orderSql + " LIMIT :limit OFFSET :offset";

        params.addValue("limit", size);
        params.addValue("offset", offset);

        LocalDate today = LocalDate.now(VN_ZONE);
        List<CampaignSummary> items = jdbc.query(querySql, params, (rs, i) -> {
            CampaignSummary summary = mapCampaignSummary(rs, today);
            return rs.getInt("receiving_shifts") > 0 ? summary : withoutRegistration(summary);
        });

        OffsetDateTime serverTime = OffsetDateTime.now(VN_ZONE);
        return new PageResponse<>(items, page, size, totalItems, totalPages, serverTime);
    }

    /**
     * Số ca còn nhận hoặc sắp mở nhận đăng ký của chiến dịch {@code c}; khớp các mã OPEN/NOT_OPEN
     * của {@link #computeAvailability}. Ca đã hủy, đã kết thúc, hết hạn hoặc đủ chỗ không được tính.
     */
    private static final String RECEIVING_SHIFTS_SQL = """
        SELECT COUNT(*) FROM shifts os
        WHERE os.campaign_id = c.id
          AND os.status NOT IN ('CANCELLED', 'COMPLETED')
          AND (os.end_time IS NULL OR now() < os.end_time)
          AND now() < LEAST(COALESCE(os.registration_close_at, os.start_time), os.start_time)
          AND ((os.registration_open_at IS NOT NULL AND now() < os.registration_open_at)
               OR (SELECT COUNT(*) FROM registrations rr
                   WHERE rr.shift_id = os.id AND rr.status = 'CONFIRMED') < os.capacity)
        """;

    /** Chiến dịch PUBLISHED nhưng không còn ca nào nhận đăng ký thì hiển thị "Đã đóng đăng ký". */
    private static CampaignSummary withoutRegistration(CampaignSummary c) {
        if (!"OPEN".equals(c.status())) return c;
        return new CampaignSummary(c.id(), c.code(), c.title(), c.summary(), c.description(), c.location(),
            c.startDate(), c.endDate(), "CLOSED", c.totalShifts(), c.totalCapacity(),
            c.confirmedRegistrations(), c.remainingSlots(), c.categoryLabel(), c.images(), c.version(), c.imageUpdatedAt());
    }

    /**
     * Chi tiết công khai để hiển thị: trạng thái chiến dịch phản ánh việc còn ca nhận đăng ký hay không.
     * Luồng đăng ký (ParticipationService) vẫn dùng {@link #findPublicCampaignDetail} để giữ mã lỗi theo từng ca.
     */
    public Optional<CampaignPublicDetail> findPublicCampaignDetailForDisplay(UUID campaignId) {
        return findPublicCampaignDetail(campaignId).map(d -> d.shifts().stream()
                .anyMatch(s -> "OPEN".equals(s.availability().code()) || "NOT_OPEN".equals(s.availability().code()))
            ? d
            : new CampaignPublicDetail(withoutRegistration(d.campaign()), d.tagline(), d.story(), d.audience(),
                d.tags(), d.preparation(), d.activities(), d.shifts(), d.serverTime()));
    }

    private CampaignSummary mapCampaignSummary(ResultSet rs, LocalDate today) throws SQLException {
        LocalDate start = rs.getDate("start_date").toLocalDate();
        LocalDate end = rs.getDate("end_date").toLocalDate();
        String rawStatus = rs.getString("status");

        // Map status phù hợp UI: OPEN (đang mở), CLOSED (đóng đăng ký), COMPLETED (hết hạn)
        String uiStatus;
        if (end.isBefore(today)) {
            uiStatus = "COMPLETED";
        } else if ("CLOSED".equalsIgnoreCase(rawStatus)) {
            uiStatus = "CLOSED";
        } else {
            uiStatus = "OPEN";
        }

        String desc = rs.getString("description");
        int totalCap = rs.getInt("total_capacity");
        int confirmed = rs.getInt("confirmed_count");

        return new CampaignSummary(
            UUID.fromString(rs.getString("id")),
            rs.getString("code"),
            rs.getString("title"),
            desc,
            desc,
            rs.getString("location"),
            start,
            end,
            uiStatus,
            rs.getInt("total_shifts"),
            totalCap,
            confirmed,
            Math.max(0, totalCap - confirmed),
            "Chiến dịch tình nguyện",
            Map.of("home", Collections.emptyMap(), "listing", Collections.emptyMap(), "cover", Collections.emptyMap()),
            rs.getInt("version"),
            rs.getString("image_updated_at")
        );
    }

    /**
     * F03 / HM5 / AC03: Lấy chi tiết chiến dịch và danh sách ca trực.
     * Chặn tuyệt đối chiến dịch DRAFT và ID không tồn tại (trả về Optional.empty() -> 404).
     */
    public Optional<CampaignPublicDetail> findPublicCampaignDetail(UUID campaignId) {
        String campaignSql = """
            SELECT c.id, c.code, c.title, c.description, c.location, c.start_date, c.end_date, c.status, c.version,
                   (SELECT ci.updated_at::text FROM campaign_images ci WHERE ci.campaign_id = c.id) AS image_updated_at,
                   COUNT(DISTINCT s.id) AS total_shifts,
                   COALESCE(SUM(s.capacity), 0) AS total_capacity,
                   COALESCE(SUM(s.confirmed), 0) AS confirmed_count,
                   (COALESCE(SUM(s.capacity), 0) - COALESCE(SUM(s.confirmed), 0)) AS remaining_slots
            FROM campaigns c
            LEFT JOIN (
                -- Đếm đăng ký theo từng ca trước khi cộng lên chiến dịch, tránh SUM(capacity) bị nhân theo số đăng ký.
                SELECT sh.id, sh.campaign_id, sh.capacity,
                       (SELECT COUNT(*) FROM registrations r WHERE r.shift_id = sh.id AND r.status = 'CONFIRMED') AS confirmed
                FROM shifts sh WHERE sh.status != 'CANCELLED'
            ) s ON c.id = s.campaign_id
            WHERE c.id = :campaignId AND c.status IN ('PUBLISHED', 'CLOSED')
            GROUP BY c.id, c.code, c.title, c.description, c.location, c.start_date, c.end_date, c.status, c.version
        """;

        LocalDate today = LocalDate.now(VN_ZONE);
        List<CampaignSummary> campList = jdbc.query(
            campaignSql,
            new MapSqlParameterSource("campaignId", campaignId),
            (rs, i) -> mapCampaignSummary(rs, today)
        );

        if (campList.isEmpty()) {
            return Optional.empty();
        }

        CampaignSummary campaign = campList.get(0);

        // Lấy danh sách activities
        String actSql = "SELECT id, name FROM activities WHERE campaign_id = :campaignId ORDER BY name ASC";
        List<ActivityView> activities = jdbc.query(
            actSql,
            new MapSqlParameterSource("campaignId", campaignId),
            (rs, i) -> new ActivityView(UUID.fromString(rs.getString("id")), rs.getString("name"))
        );

        // Lấy danh sách shifts kèm availability tính toán
        String shiftSql = """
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

        OffsetDateTime now = OffsetDateTime.now(VN_ZONE);
        List<ShiftPublicView> shifts = jdbc.query(
            shiftSql,
            new MapSqlParameterSource("campaignId", campaignId),
            (rs, i) -> {
                int cap = rs.getInt("capacity");
                int conf = rs.getInt("confirmed_count");
                String rawStatus = rs.getString("status");
                OffsetDateTime start = rs.getObject("start_time", OffsetDateTime.class);
                OffsetDateTime end = rs.getObject("end_time", OffsetDateTime.class);
                OffsetDateTime regOpen = rs.getObject("registration_open_at", OffsetDateTime.class);
                OffsetDateTime regClose = rs.getObject("registration_close_at", OffsetDateTime.class);
                OffsetDateTime deadline = rs.getObject("transfer_cancel_deadline", OffsetDateTime.class);

                ShiftAvailability availability = computeAvailability(
                    rawStatus, campaign.status(), start, end, regOpen, regClose, cap, conf, now
                );

                String uiShiftStatus = "COMPLETED".equals(availability.code()) ? "COMPLETED" : rawStatus;

                return new ShiftPublicView(
                    UUID.fromString(rs.getString("id")),
                    UUID.fromString(rs.getString("campaign_id")),
                    rs.getString("activity_id") != null ? UUID.fromString(rs.getString("activity_id")) : null,
                    rs.getString("name"),
                    start,
                    end,
                    rs.getString("location"),
                    cap,
                    conf,
                    uiShiftStatus,
                    regOpen,
                    regClose,
                    deadline,
                    rs.getInt("version"),
                    availability
                );
            }
        );

        return Optional.of(new CampaignPublicDetail(
            campaign,
            null,
            null,
            null,
            List.of(),
            List.of(),
            activities,
            shifts,
            now
        ));
    }

    private ShiftAvailability computeAvailability(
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
            return new ShiftAvailability(false, "CANCELLED", "Ca đã hủy", "Ca đã hủy để điều chỉnh phương án an toàn. Không nhận đăng ký.");
        }
        if ("COMPLETED".equalsIgnoreCase(shiftStatus) || (endTime != null && !now.isBefore(endTime))) {
            return new ShiftAvailability(false, "COMPLETED", "Đã kết thúc", "Ca đã kết thúc, không nhận đăng ký mới.");
        }
        if (!"OPEN".equalsIgnoreCase(campaignStatus)) {
            return new ShiftAvailability(false, "CAMPAIGN_CLOSED", "Chiến dịch đã đóng đăng ký", "Chiến dịch không tiếp nhận đăng ký mới.");
        }
        OffsetDateTime effectiveClose = closeAt;
        if (startTime != null && (effectiveClose == null || startTime.isBefore(effectiveClose))) {
            effectiveClose = startTime;
        }
        if (effectiveClose != null && !now.isBefore(effectiveClose)) {
            return new ShiftAvailability(false, "EXPIRED", "Hết hạn đăng ký", "Đã hết hạn đăng ký hoặc ca đã bắt đầu. Vui lòng chọn ca khác.");
        }
        if (openAt != null && now.isBefore(openAt)) {
            return new ShiftAvailability(false, "NOT_OPEN", "Chưa mở đăng ký", "Ca chưa đến thời điểm mở đăng ký.");
        }
        if (confirmed >= capacity) {
            return new ShiftAvailability(false, "FULL", "Đã đủ chỗ", "Đã đủ " + capacity + " tình nguyện viên. Vui lòng chọn ca khác.");
        }
        return new ShiftAvailability(true, "OPEN", "Còn chỗ", null);
    }

    public List<CampaignSummary> findPublicCampaigns(LocalDate fromDate, LocalDate toDate, Boolean hasSlots) {
        PageResponse<CampaignSummary> page = findPublicCampaignsPaged(null, fromDate, toDate, hasSlots, "start-asc", 1, 100);
        return page.items();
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
