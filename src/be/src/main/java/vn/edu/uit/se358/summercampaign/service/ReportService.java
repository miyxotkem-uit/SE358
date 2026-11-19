package vn.edu.uit.se358.summercampaign.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.repository.ReportRepository;
import vn.edu.uit.se358.summercampaign.repository.ReportRepository.SnapshotRow;
import vn.edu.uit.se358.summercampaign.security.AccessService;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.OffsetDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Supplier;

/** F07 · HM10: chỉ số do server tính, snapshot DRAFT → PUBLISHED → WITHDRAWN có audit và Idempotency-Key. */
@Service
public class ReportService {
    private final ReportRepository repo;
    private final AccessService access;
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    public ReportService(ReportRepository repo, AccessService access, JdbcTemplate jdbc, ObjectMapper json) {
        this.repo = repo;
        this.access = access;
        this.jdbc = jdbc;
        this.json = json;
    }

    public record SnapshotDto(UUID id, UUID campaignId, int schemaVersion, String status, OffsetDateTime dataAsOf,
                              OffsetDateTime publishedAt, String withdrawalReason, int version,
                              OffsetDateTime createdAt, JsonNode payload) {}

    /** Bản công khai: chỉ trường tổng hợp, không có lý do thu hồi, version hay dữ liệu cá nhân. */
    public record PublicReportDto(UUID id, UUID campaignId, int schemaVersion, OffsetDateTime dataAsOf,
                                  OffsetDateTime publishedAt, JsonNode payload) {}

    public record CurrentReportDto(UUID campaignId, OffsetDateTime dataAsOf, JsonNode scope, JsonNode metrics) {}

    @Transactional(readOnly = true)
    public CurrentReportDto current(UUID campaignId) {
        access.campaign(campaignId);
        var report = repo.current(campaignId).orElseThrow(this::campaignNotFound);
        JsonNode payload = read(report.payload());
        return new CurrentReportDto(campaignId, report.dataAsOf(), payload.get("scope"), payload.get("metrics"));
    }

    @Transactional(readOnly = true)
    public List<SnapshotDto> list(UUID campaignId) {
        access.campaign(campaignId);
        return repo.listByCampaign(campaignId).stream().map(this::dto).toList();
    }

    @Transactional
    public SnapshotDto createDraft(UUID campaignId, Map<String, Object> body, String key) {
        access.campaign(campaignId);
        UUID actor = access.userId();
        return idempotent(actor, key, "HM10_CREATE_SNAPSHOT", campaignId, body, () -> {
            // AC01: số liệu chỉ do server tính; client gửi kèm số tổng bị từ chối.
            if (body != null && !body.isEmpty())
                throw new BusinessException("VALIDATION_ERROR", "Không nhận số liệu từ client; máy chủ tự tính snapshot.",
                    HttpStatus.BAD_REQUEST, Map.of("fields", body.keySet()));
            repo.lockCampaign(campaignId).orElseThrow(this::campaignNotFound);
            SnapshotRow created = repo.createDraft(campaignId);
            audit(actor, "CREATE_REPORT_SNAPSHOT", created.id(), Map.of("campaignId", campaignId, "dataAsOf", created.dataAsOf().toString()));
            return dto(created);
        });
    }

    @Transactional
    public SnapshotDto publish(UUID snapshotId, Integer expectedVersion, String key) {
        SnapshotRow found = authorize(snapshotId);
        UUID actor = access.userId();
        return idempotent(actor, key, "HM10_PUBLISH_SNAPSHOT", snapshotId, "expectedVersion=" + expectedVersion, () -> {
            if (expectedVersion == null)
                throw new BusinessException("VALIDATION_ERROR", "Thiếu expectedVersion của bản đã xem trước.", HttpStatus.BAD_REQUEST);
            String campaignStatus = repo.lockCampaign(found.campaignId()).orElseThrow(this::campaignNotFound);
            SnapshotRow row = repo.lock(snapshotId).orElseThrow(this::snapshotNotFound);
            if (!"DRAFT".equals(row.status()))
                throw new BusinessException("INVALID_REPORT_STATE", "Chỉ công bố được bản nháp (DRAFT).", HttpStatus.CONFLICT);
            if (row.version() != expectedVersion)
                throw new BusinessException("STALE_VERSION", "Bản nháp đã thay đổi so với bản bạn xem; tải lại rồi thử lại.", HttpStatus.CONFLICT);
            if (!List.of("PUBLISHED", "CLOSED").contains(campaignStatus) || !repo.hasClosedShift(found.campaignId()))
                throw new BusinessException("INVALID_REPORT_STATE",
                    "Chỉ công bố báo cáo của chiến dịch đã công bố và có ít nhất một ca đã chốt điểm danh.", HttpStatus.CONFLICT);
            // Tối đa một bản PUBLISHED/chiến dịch: bản cũ chuyển WITHDRAWN (giữ nguyên số liệu) trong cùng giao dịch.
            Optional<SnapshotRow> previous = repo.lockPublished(found.campaignId());
            previous.ifPresent(old -> {
                repo.withdraw(old.id(), "Được thay bằng bản công bố " + snapshotId);
                audit(actor, "SUPERSEDE_REPORT_SNAPSHOT", old.id(), Map.of("replacedBy", snapshotId));
            });
            SnapshotRow published = repo.publish(snapshotId);
            audit(actor, "PUBLISH_REPORT_SNAPSHOT", snapshotId, Map.of("campaignId", found.campaignId(), "version", expectedVersion));
            return dto(published);
        });
    }

    @Transactional
    public SnapshotDto withdraw(UUID snapshotId, String reason, Integer expectedVersion, String key) {
        SnapshotRow found = authorize(snapshotId);
        UUID actor = access.userId();
        String trimmed = reason == null ? "" : reason.trim();
        return idempotent(actor, key, "HM10_WITHDRAW_SNAPSHOT", snapshotId,
            "reason=" + trimmed + "|expectedVersion=" + expectedVersion, () -> {
            if (trimmed.isEmpty())
                throw new BusinessException("VALIDATION_ERROR", "Thu hồi cần nêu lý do.", HttpStatus.BAD_REQUEST, Map.of("reason", "Bắt buộc"));
            repo.lockCampaign(found.campaignId()).orElseThrow(this::campaignNotFound);
            SnapshotRow row = repo.lock(snapshotId).orElseThrow(this::snapshotNotFound);
            if (!"PUBLISHED".equals(row.status()))
                throw new BusinessException("INVALID_REPORT_STATE", "Chỉ thu hồi được bản đang công bố.", HttpStatus.CONFLICT);
            if (expectedVersion != null && row.version() != expectedVersion)
                throw new BusinessException("STALE_VERSION", "Bản công bố đã thay đổi; tải lại rồi thử lại.", HttpStatus.CONFLICT);
            SnapshotRow withdrawn = repo.withdraw(snapshotId, trimmed);
            audit(actor, "WITHDRAW_REPORT_SNAPSHOT", snapshotId, Map.of("campaignId", found.campaignId(), "reason", trimmed));
            return dto(withdrawn);
        });
    }

    @Transactional(readOnly = true)
    public PublicReportDto published(UUID campaignId) {
        SnapshotRow row = repo.findPublished(campaignId).orElseThrow(() ->
            new BusinessException("NOT_FOUND", "Chiến dịch chưa có báo cáo được công bố.", HttpStatus.NOT_FOUND));
        return new PublicReportDto(row.id(), row.campaignId(), row.schemaVersion(), row.dataAsOf(), row.publishedAt(), read(row.payload()));
    }

    /** Kiểm quyền theo chiến dịch của snapshot; không tiết lộ snapshot tồn tại với người không có quyền. */
    private SnapshotRow authorize(UUID snapshotId) {
        SnapshotRow row = repo.find(snapshotId).orElseThrow(this::snapshotNotFound);
        access.campaign(row.campaignId());
        return row;
    }

    /** Mục 2.2: cùng actor/key + cùng nội dung ⇒ phát lại kết quả cũ trước kiểm trạng thái; khác nội dung ⇒ 409 KEY_REUSED. */
    private SnapshotDto idempotent(UUID actor, String key, String action, UUID target, Object body, Supplier<SnapshotDto> run) {
        if (key == null || key.isBlank() || key.length() > 128)
            throw new BusinessException("VALIDATION_ERROR", "Thiếu hoặc sai Idempotency-Key.", HttpStatus.BAD_REQUEST);
        // body là chuỗi cố định hoặc Map giữ thứ tự từ JSON (LinkedHashMap) để hash ổn định giữa các lần khởi động.
        String hash = sha256(action + "|" + target + "|" + (body instanceof String text ? text : write(body)));
        // Tuần tự hóa theo actor/key trước khi đọc biên nhận: lượt gửi lại đồng thời chờ lượt đầu commit rồi phát lại kết quả.
        jdbc.queryForList("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))", actor + "|" + key);
        var previous = jdbc.queryForList(
            "SELECT payload_hash, response_body::text AS body FROM request_records WHERE actor_id = ? AND request_key = ?", actor, key);
        if (!previous.isEmpty()) {
            if (!hash.equals(previous.get(0).get("payload_hash")))
                throw new BusinessException("KEY_REUSED", "Idempotency-Key đã dùng cho yêu cầu khác.", HttpStatus.CONFLICT);
            try {
                return json.readValue((String) previous.get(0).get("body"), SnapshotDto.class);
            } catch (Exception e) {
                throw new IllegalStateException("RequestRecord hỏng", e);
            }
        }
        SnapshotDto result = run.get();
        jdbc.update("INSERT INTO request_records (actor_id, request_key, action_type, target_id, payload_hash, response_status, response_body) "
            + "VALUES (?, ?, ?, ?, ?, 200, ?::jsonb)", actor, key, action, target, hash, write(result));
        return result;
    }

    private void audit(UUID actor, String action, UUID target, Map<String, Object> details) {
        jdbc.update("INSERT INTO audit_logs (actor_id, action, target_type, target_id, details) VALUES (?, ?, 'report_snapshots', ?, ?::jsonb)",
            actor, action, target, write(details));
    }

    private SnapshotDto dto(SnapshotRow row) {
        return new SnapshotDto(row.id(), row.campaignId(), row.schemaVersion(), row.status(), row.dataAsOf(), row.publishedAt(),
            row.withdrawalReason(), row.version(), row.createdAt(), read(row.payload()));
    }

    private JsonNode read(String value) {
        try {
            return json.readTree(value);
        } catch (Exception e) {
            throw new IllegalStateException("Payload snapshot không phải JSON", e);
        }
    }

    private String write(Object value) {
        try {
            return json.writeValueAsString(value);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static String sha256(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private BusinessException campaignNotFound() {
        return new BusinessException("NOT_FOUND", "Không tìm thấy chiến dịch.", HttpStatus.NOT_FOUND);
    }

    private BusinessException snapshotNotFound() {
        return new BusinessException("NOT_FOUND", "Không tìm thấy bản báo cáo.", HttpStatus.NOT_FOUND);
    }
}
