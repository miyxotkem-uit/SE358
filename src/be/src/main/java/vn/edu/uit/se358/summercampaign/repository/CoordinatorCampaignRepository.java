package vn.edu.uit.se358.summercampaign.repository;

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
import java.util.*;

@Repository
public class CoordinatorCampaignRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public CoordinatorCampaignRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record ScheduleEdit(
        boolean allowed,
        String deadlineAt,
        String reason
    ) {}

    public record ManagedCampaignDto(
        String id,
        String code,
        String title,
        String description,
        String location,
        String startDate,
        String endDate,
        String status,
        int version,
        int activityCount,
        int shiftCount,
        boolean canEdit,
        ScheduleEdit scheduleEdit,
        String imageUpdatedAt
    ) {}

    public record StoredImage(String contentType, byte[] data, String updatedAt) {}

    public record ManagedActivityDto(
        String id,
        String campaignId,
        String name,
        String description,
        int version,
        int shiftCount
    ) {}

    public record PageResult<T>(
        List<T> items,
        int page,
        int pageSize,
        long totalItems
    ) {}

    public PageResult<ManagedCampaignDto> listCampaigns(
        UUID actorId,
        String query,
        String status,
        int page,
        int pageSize
    ) {
        String actorRole = getActorRole(actorId);
        boolean isAdmin = "PRIMARY_COORDINATOR".equals(actorRole);

        StringBuilder whereClause = new StringBuilder(" WHERE 1=1 ");
        MapSqlParameterSource params = new MapSqlParameterSource();
        params.addValue("actorId", actorId);

        if (!isAdmin) {
            // Phạm vi theo phân công, khớp AccessService.campaign(id): bị gỡ phân công thì không còn thấy chiến dịch.
            whereClause.append(" AND ca.coordinator_id IS NOT NULL ");
        }

        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            whereClause.append(" AND c.status = :status ");
            params.addValue("status", status.toUpperCase());
        }

        if (query != null && !query.isBlank()) {
            whereClause.append(" AND (LOWER(c.code) LIKE :q OR LOWER(c.title) LIKE :q OR LOWER(c.location) LIKE :q) ");
            params.addValue("q", "%" + query.trim().toLowerCase() + "%");
        }

        String countSql = """
            SELECT COUNT(DISTINCT c.id)
            FROM campaigns c
            LEFT JOIN coordinator_assignments ca ON c.id = ca.campaign_id AND ca.coordinator_id = :actorId
        """ + whereClause;

        Long totalItems = jdbc.queryForObject(countSql, params, Long.class);
        if (totalItems == null || totalItems == 0) {
            return new PageResult<>(List.of(), page, pageSize, 0);
        }

        int offset = (page - 1) * pageSize;
        params.addValue("limit", pageSize);
        params.addValue("offset", offset);

        String sql = """
            SELECT c.id, c.code, c.title, c.description, c.location,
                   c.start_date, c.end_date, c.status, c.version,
                   (SELECT ci.updated_at::text FROM campaign_images ci WHERE ci.campaign_id = c.id) AS image_updated_at,
                   COUNT(DISTINCT a.id) AS activity_count,
                   COUNT(DISTINCT s.id) AS shift_count,
                   (:isAdmin OR ca.coordinator_id IS NOT NULL) AS can_edit,
                   CASE 
                       WHEN c.status = 'CLOSED' THEN false
                       WHEN c.start_date <= CURRENT_DATE THEN false
                       ELSE true
                   END AS schedule_edit_allowed,
                   CASE
                       WHEN c.status = 'CLOSED' THEN 'Chiến dịch đã đóng.'
                       WHEN c.start_date <= CURRENT_DATE THEN 'Chiến dịch đã hoặc đang diễn ra.'
                       ELSE NULL
                   END AS schedule_edit_reason
            FROM campaigns c
            LEFT JOIN coordinator_assignments ca ON c.id = ca.campaign_id AND ca.coordinator_id = :actorId
            LEFT JOIN activities a ON c.id = a.campaign_id
            LEFT JOIN shifts s ON c.id = s.campaign_id AND s.status != 'CANCELLED'
        """ + whereClause + """
            GROUP BY c.id, c.code, c.title, c.description, c.location,
                     c.start_date, c.end_date, c.status, c.version, ca.coordinator_id
            ORDER BY c.created_at DESC
            LIMIT :limit OFFSET :offset
        """;
        params.addValue("isAdmin", isAdmin);

        List<ManagedCampaignDto> items = jdbc.query(sql, params, this::mapCampaignRow);
        return new PageResult<>(items, page, pageSize, totalItems);
    }

    public Optional<ManagedCampaignDto> findCampaignById(UUID campaignId, UUID actorId) {
        String actorRole = getActorRole(actorId);
        boolean isAdmin = "PRIMARY_COORDINATOR".equals(actorRole);

        String sql = """
            SELECT c.id, c.code, c.title, c.description, c.location,
                   c.start_date, c.end_date, c.status, c.version,
                   (SELECT ci.updated_at::text FROM campaign_images ci WHERE ci.campaign_id = c.id) AS image_updated_at,
                   COUNT(DISTINCT a.id) AS activity_count,
                   COUNT(DISTINCT s.id) AS shift_count,
                   (:isAdmin OR ca.coordinator_id IS NOT NULL) AS can_edit,
                   CASE 
                       WHEN c.status = 'CLOSED' THEN false
                       WHEN c.start_date <= CURRENT_DATE THEN false
                       ELSE true
                   END AS schedule_edit_allowed,
                   CASE
                       WHEN c.status = 'CLOSED' THEN 'Chiến dịch đã đóng.'
                       WHEN c.start_date <= CURRENT_DATE THEN 'Chiến dịch đã hoặc đang diễn ra.'
                       ELSE NULL
                   END AS schedule_edit_reason
            FROM campaigns c
            LEFT JOIN coordinator_assignments ca ON c.id = ca.campaign_id AND ca.coordinator_id = :actorId
            LEFT JOIN activities a ON c.id = a.campaign_id
            LEFT JOIN shifts s ON c.id = s.campaign_id AND s.status != 'CANCELLED'
            WHERE c.id = :campaignId
            GROUP BY c.id, c.code, c.title, c.description, c.location,
                     c.start_date, c.end_date, c.status, c.version, ca.coordinator_id
        """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("campaignId", campaignId)
            .addValue("actorId", actorId)
            .addValue("isAdmin", isAdmin);

        List<ManagedCampaignDto> list = jdbc.query(sql, params, this::mapCampaignRow);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Transactional
    public ManagedCampaignDto createCampaign(
        UUID actorId,
        String code,
        String title,
        String description,
        String location,
        LocalDate startDate,
        LocalDate endDate
    ) {
        String actorRole = getActorRole(actorId);
        if (!"PRIMARY_COORDINATOR".equals(actorRole) && !"COORDINATOR".equals(actorRole)) {
            throw new BusinessException("FORBIDDEN", "Bạn không có quyền tạo chiến dịch.", HttpStatus.FORBIDDEN);
        }

        UUID id = UUID.randomUUID();
        String sql = """
            INSERT INTO campaigns (id, code, title, description, location, start_date, end_date, status, created_by, version)
            VALUES (:id, :code, :title, :description, :location, :startDate, :endDate, 'DRAFT', :actorId, 1)
        """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("id", id)
            .addValue("code", code.trim())
            .addValue("title", title.trim())
            .addValue("description", description != null && !description.isBlank() ? description.trim() : null)
            .addValue("location", location.trim())
            .addValue("startDate", startDate)
            .addValue("endDate", endDate)
            .addValue("actorId", actorId);

        try {
            jdbc.update(sql, params);
        } catch (DuplicateKeyException e) {
            throw new BusinessException("VALIDATION", "Mã chiến dịch đã được sử dụng.", HttpStatus.BAD_REQUEST,
                Map.of("code", "Mã chiến dịch đã được sử dụng."));
        }

        // Chỉ phân công khi người tạo là COORDINATOR: trigger guard_coordinator_assignment từ chối
        // mọi vai trò khác, còn PRIMARY_COORDINATOR đã quản lý mọi chiến dịch nên không cần phân công.
        if ("COORDINATOR".equals(actorRole)) {
            String assignSql = """
                INSERT INTO coordinator_assignments (campaign_id, coordinator_id, assigned_by)
                VALUES (:campaignId, :actorId, :actorId)
                ON CONFLICT (campaign_id, coordinator_id) DO NOTHING
            """;
            jdbc.update(assignSql, Map.of("campaignId", id, "actorId", actorId));
        }

        return findCampaignById(id, actorId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch vừa tạo.", HttpStatus.INTERNAL_SERVER_ERROR));
    }

    @Transactional
    public ManagedCampaignDto updateCampaign(
        UUID actorId,
        UUID campaignId,
        Integer expectedVersion,
        String code,
        String title,
        String description,
        String location,
        LocalDate startDate,
        LocalDate endDate
    ) {
        ManagedCampaignDto current = findCampaignById(campaignId, actorId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND));

        if (!current.canEdit()) {
            throw new BusinessException("FORBIDDEN", "Bạn không có quyền lưu chiến dịch này.", HttpStatus.FORBIDDEN);
        }

        if (expectedVersion != null && current.version() != expectedVersion) {
            throw new BusinessException("STALE_VERSION", "Chiến dịch đã được cập nhật ở nơi khác. Dữ liệu bạn nhập vẫn được giữ lại.", HttpStatus.CONFLICT);
        }

        // Cutoff check: nếu không được sửa lịch, không được đổi ngày hoặc địa điểm
        if (!current.scheduleEdit().allowed()) {
            boolean datesChanged = !Objects.equals(LocalDate.parse(current.startDate()), startDate)
                || !Objects.equals(LocalDate.parse(current.endDate()), endDate);
            boolean locationChanged = !Objects.equals(current.location(), location.trim());
            if (datesChanged || locationChanged) {
                throw new BusinessException("CUTOFF", "Thời gian và địa điểm đã khóa. Hãy tải lại để kiểm tra hạn sửa.", HttpStatus.BAD_REQUEST);
            }
        }

        String sql = """
            UPDATE campaigns
            SET code = :code,
                title = :title,
                description = :description,
                location = :location,
                start_date = :startDate,
                end_date = :endDate,
                version = version + 1,
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
            WHERE id = :campaignId AND version = :expectedVersion
        """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("campaignId", campaignId)
            .addValue("expectedVersion", current.version())
            .addValue("code", code.trim())
            .addValue("title", title.trim())
            .addValue("description", description != null && !description.isBlank() ? description.trim() : null)
            .addValue("location", location.trim())
            .addValue("startDate", startDate)
            .addValue("endDate", endDate);

        try {
            int updated = jdbc.update(sql, params);
            if (updated == 0) {
                throw new BusinessException("STALE_VERSION", "Chiến dịch đã được cập nhật ở nơi khác. Dữ liệu bạn nhập vẫn được giữ lại.", HttpStatus.CONFLICT);
            }
        } catch (DuplicateKeyException e) {
            throw new BusinessException("VALIDATION", "Mã chiến dịch đã được sử dụng.", HttpStatus.BAD_REQUEST,
                Map.of("code", "Mã chiến dịch đã được sử dụng."));
        }

        return findCampaignById(campaignId, actorId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND));
    }

    public List<ManagedActivityDto> listActivities(UUID campaignId) {
        String sql = """
            SELECT a.id, a.campaign_id, a.name, a.description,
                   c.version AS campaign_version,
                   COUNT(s.id) AS shift_count
            FROM activities a
            JOIN campaigns c ON a.campaign_id = c.id
            LEFT JOIN shifts s ON a.id = s.activity_id AND s.status != 'CANCELLED'
            WHERE a.campaign_id = :campaignId
            GROUP BY a.id, a.campaign_id, a.name, a.description, c.version
            ORDER BY a.created_at ASC
        """;

        return jdbc.query(sql, Map.of("campaignId", campaignId), (rs, i) -> new ManagedActivityDto(
            rs.getString("id"),
            rs.getString("campaign_id"),
            rs.getString("name"),
            rs.getString("description"),
            rs.getInt("campaign_version"),
            rs.getInt("shift_count")
        ));
    }

    @Transactional
    public ManagedActivityDto saveActivity(
        UUID actorId,
        UUID campaignId,
        UUID activityId,
        Integer expectedVersion,
        String name,
        String description
    ) {
        ManagedCampaignDto campaign = findCampaignById(campaignId, actorId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND));

        if (!campaign.canEdit()) {
            throw new BusinessException("FORBIDDEN", "Bạn không có quyền sửa hoạt động.", HttpStatus.FORBIDDEN);
        }

        if (activityId == null) {
            // Tạo mới hoạt động
            UUID newId = UUID.randomUUID();
            String insertSql = """
                INSERT INTO activities (id, campaign_id, name, description)
                VALUES (:id, :campaignId, :name, :description)
            """;
            jdbc.update(insertSql, Map.of(
                "id", newId,
                "campaignId", campaignId,
                "name", name.trim(),
                "description", description != null && !description.isBlank() ? description.trim() : ""
            ));

            // Tăng version chiến dịch
            jdbc.update("UPDATE campaigns SET version = version + 1, updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE id = :id",
                Map.of("id", campaignId));

            return new ManagedActivityDto(newId.toString(), campaignId.toString(), name.trim(), description, campaign.version() + 1, 0);
        } else {
            // Sửa hoạt động
            String updateSql = """
                UPDATE activities
                SET name = :name,
                    description = :description
                WHERE id = :activityId AND campaign_id = :campaignId
            """;
            int updated = jdbc.update(updateSql, Map.of(
                "activityId", activityId,
                "campaignId", campaignId,
                "name", name.trim(),
                "description", description != null && !description.isBlank() ? description.trim() : ""
            ));
            if (updated == 0) {
                throw new BusinessException("NOT_FOUND", "Không tìm thấy hoạt động trong chiến dịch này.", HttpStatus.NOT_FOUND);
            }

            jdbc.update("UPDATE campaigns SET version = version + 1, updated_at = timezone('Asia/Ho_Chi_Minh', now()) WHERE id = :id",
                Map.of("id", campaignId));

            int shiftCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM shifts WHERE activity_id = :activityId AND status != 'CANCELLED'",
                Map.of("activityId", activityId),
                Integer.class
            );

            return new ManagedActivityDto(activityId.toString(), campaignId.toString(), name.trim(), description, campaign.version() + 1, shiftCount);
        }
    }

    /** Ghi đè ảnh hiện có và ghi nhật ký; trả về thời điểm lưu để client làm mới bộ đệm. */
    @Transactional
    public String saveImage(UUID campaignId, UUID actorId, String contentType, byte[] data) {
        String updatedAt = jdbc.queryForObject("""
            INSERT INTO campaign_images (campaign_id, content_type, data, updated_by)
            VALUES (:campaignId, :contentType, :data, :actorId)
            ON CONFLICT (campaign_id) DO UPDATE
               SET content_type = EXCLUDED.content_type, data = EXCLUDED.data,
                   updated_by = EXCLUDED.updated_by, updated_at = timezone('Asia/Ho_Chi_Minh', now())
            RETURNING updated_at::text
        """, new MapSqlParameterSource()
            .addValue("campaignId", campaignId)
            .addValue("actorId", actorId)
            .addValue("contentType", contentType)
            .addValue("data", data), String.class);
        auditImage(actorId, "CAMPAIGN_IMAGE_SAVED", campaignId,
            "{\"contentType\":\"" + contentType + "\",\"bytes\":" + data.length + "}");
        return updatedAt;
    }

    /** Chỉ ghi nhật ký khi thật sự có ảnh bị xóa. */
    @Transactional
    public boolean deleteImage(UUID campaignId, UUID actorId) {
        boolean deleted = jdbc.update("DELETE FROM campaign_images WHERE campaign_id = :campaignId",
            Map.of("campaignId", campaignId)) > 0;
        if (deleted) auditImage(actorId, "CAMPAIGN_IMAGE_DELETED", campaignId, "{}");
        return deleted;
    }

    private void auditImage(UUID actorId, String action, UUID campaignId, String details) {
        jdbc.update("""
            INSERT INTO audit_logs (actor_id, action, target_type, target_id, details)
            VALUES (:actorId, :action, 'campaign_images', :campaignId, :details::jsonb)
        """, new MapSqlParameterSource()
            .addValue("actorId", actorId)
            .addValue("action", action)
            .addValue("campaignId", campaignId)
            .addValue("details", details));
    }

    /** publicOnly: chỉ trả ảnh của chiến dịch đã công bố hoặc đã đóng, giống quy tắc trang công khai. */
    public Optional<StoredImage> findImage(UUID campaignId, boolean publicOnly) {
        String sql = """
            SELECT ci.content_type, ci.data, ci.updated_at::text AS updated_at
            FROM campaign_images ci JOIN campaigns c ON c.id = ci.campaign_id
            WHERE ci.campaign_id = :campaignId
        """ + (publicOnly ? " AND c.status IN ('PUBLISHED', 'CLOSED')" : "");
        List<StoredImage> list = jdbc.query(sql, Map.of("campaignId", campaignId), (rs, i) ->
            new StoredImage(rs.getString("content_type"), rs.getBytes("data"), rs.getString("updated_at")));
        return list.stream().findFirst();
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

    private String getActorRole(UUID actorId) {
        String sql = "SELECT role FROM profiles WHERE id = :actorId";
        List<String> roles = jdbc.query(sql, Map.of("actorId", actorId), (rs, i) -> rs.getString("role"));
        return roles.isEmpty() ? "VOLUNTEER" : roles.get(0);
    }

    private ManagedCampaignDto mapCampaignRow(ResultSet rs, int i) throws SQLException {
        return new ManagedCampaignDto(
            rs.getString("id"),
            rs.getString("code"),
            rs.getString("title"),
            rs.getString("description"),
            rs.getString("location"),
            rs.getDate("start_date").toString(),
            rs.getDate("end_date").toString(),
            rs.getString("status"),
            rs.getInt("version"),
            rs.getInt("activity_count"),
            rs.getInt("shift_count"),
            rs.getBoolean("can_edit"),
            new ScheduleEdit(
                rs.getBoolean("schedule_edit_allowed"),
                null,
                rs.getString("schedule_edit_reason")
            ),
            rs.getString("image_updated_at")
        );
    }
}
