package vn.edu.uit.se358.summercampaign;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** HM10 (#11) · T12, T17, T18: chỉ số, snapshot DRAFT/PUBLISHED/WITHDRAWN và API công khai. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class Hm10ReportIntegrationTest {
    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID OUTSIDER = UUID.fromString("a0000000-0000-0000-0000-0000000000c1");
    static final UUID CAMPAIGN = UUID.fromString("c1000000-0000-0000-0000-000000000001");
    static final UUID EMPTY = UUID.fromString("c1000000-0000-0000-0000-000000000002");
    static final UUID S1 = UUID.fromString("f1000000-0000-0000-0000-000000000001");
    static final UUID S2 = UUID.fromString("f1000000-0000-0000-0000-000000000002");
    static final UUID[] PEOPLE = {
        UUID.fromString("a1000000-0000-0000-0000-000000000001"),
        UUID.fromString("a1000000-0000-0000-0000-000000000002"),
        UUID.fromString("a1000000-0000-0000-0000-000000000003"),
    };

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) throws Exception {
        Hm1IntegrationTest.properties(registry);
    }

    @AfterAll
    static void close() throws Exception {
        Hm1IntegrationTest.stop();
    }

    /** Dữ liệu lịch sử (ca đã qua) chỉ dựng được khi tạm tắt trigger nghiệp vụ; giao dịch test luôn rollback. */
    void raw(String sql, Object... args) {
        jdbc.execute("SET LOCAL session_replication_role = replica");
        jdbc.update(sql, args);
        jdbc.execute("SET LOCAL session_replication_role = origin");
    }

    void register(UUID shift, UUID person, String result) {
        UUID reg = UUID.randomUUID();
        raw("INSERT INTO registrations (id, shift_id, user_id, campaign_id, status) VALUES (?, ?, ?, ?, 'CONFIRMED')",
            reg, shift, person, CAMPAIGN);
        raw("INSERT INTO attendances (registration_id, shift_id, user_id, status) VALUES (?, ?, ?, ?)", reg, shift, person, result);
    }

    void shift(UUID id, UUID campaign, String day, boolean closed) {
        raw("""
            INSERT INTO shifts (id, campaign_id, name, location, start_time, end_time, registration_open_at, registration_close_at,
                                transfer_cancel_deadline, capacity, status, attendance_closed_at)
            VALUES (?, ?, 'Ca ' || ?, 'Cần Giờ', (?::date + time '07:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
                    (?::date + time '11:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', '2026-01-01T00:00:00+07:00',
                    (?::date + time '06:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', (?::date + time '06:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
                    10, ?, ?)
            """, id, campaign, day, day, day, day, day, closed ? "COMPLETED" : "SCHEDULED",
            closed ? java.sql.Timestamp.valueOf(day + " 12:00:00") : null);
    }

    @BeforeEach
    void seed() {
        jdbc.execute("TRUNCATE audit_logs, request_records, report_snapshots, attendances, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");
        jdbc.update("UPDATE profiles SET role='PRIMARY_COORDINATOR', status='ACTIVE' WHERE id=?", ADMIN);
        jdbc.update("UPDATE profiles SET role='VOLUNTEER', status='ACTIVE' WHERE id=?", USER);
        // Hồ sơ phụ chèn thẳng (bỏ qua FK tới auth.users ở chế độ schema Supabase).
        raw("INSERT INTO profiles (id, email, full_name, role) VALUES (?, 'outsider@example.com', 'Điều phối khác', 'COORDINATOR') ON CONFLICT (id) DO NOTHING", OUTSIDER);
        for (int i = 0; i < PEOPLE.length; i++)
            raw("INSERT INTO profiles (id, email, full_name) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING",
                PEOPLE[i], "tnv" + i + "@example.com", "Tình nguyện viên " + i);
        for (UUID id : new UUID[] {CAMPAIGN, EMPTY})
            raw("INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by) VALUES (?, ?, 'Chiến dịch báo cáo', 'Cần Giờ', '2026-01-01', '2026-12-31', 'PUBLISHED', ?)",
                id, id.equals(CAMPAIGN) ? "BC-1" : "BC-0", ADMIN);
        // Bộ đối chiếu của Word: 3 người / 4 lượt, 3 có mặt / 1 vắng trên ca đã chốt ⇒ 75%.
        shift(S1, CAMPAIGN, "2026-06-01", true);
        shift(S2, CAMPAIGN, "2026-06-02", true);
        register(S1, PEOPLE[0], "PRESENT");
        register(S1, PEOPLE[1], "PRESENT");
        register(S1, PEOPLE[2], "ABSENT");
        register(S2, PEOPLE[0], "PRESENT");
    }

    String bearer(UUID actor) throws Exception {
        return "Bearer " + Hm1IntegrationTest.token(actor);
    }

    ResultActions command(String path, String body, String key) throws Exception {
        var request = post(path).header("Authorization", bearer(ADMIN)).header("Idempotency-Key", key);
        if (body != null) request = request.contentType(MediaType.APPLICATION_JSON).content(body);
        return mvc.perform(request);
    }

    JsonNode draft() throws Exception {
        String body = command("/api/v1/campaigns/" + CAMPAIGN + "/report-snapshots", null, UUID.randomUUID().toString())
            .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("DRAFT"))
            .andReturn().getResponse().getContentAsString();
        return json.readTree(body);
    }

    ResultActions publish(JsonNode snapshot, int version, String key) throws Exception {
        return command("/api/v1/report-snapshots/" + snapshot.get("id").asText() + "/publish", "{\"expectedVersion\":" + version + "}", key);
    }

    @Test
    @DisplayName("AC01/AC02: năm chỉ số đúng bộ đối chiếu 75%; mẫu số 0 trả null, không gán 0%")
    void metricsMatchReferenceAndEmptyDenominatorIsNull() throws Exception {
        mvc.perform(get("/api/v1/campaigns/" + CAMPAIGN + "/report").header("Authorization", bearer(ADMIN)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.dataAsOf").exists())
            .andExpect(jsonPath("$.scope.type").value("CAMPAIGN"))
            .andExpect(jsonPath("$.metrics.uniqueVolunteers").value(3))
            .andExpect(jsonPath("$.metrics.validRegistrations").value(4))
            .andExpect(jsonPath("$.metrics.presentCount").value(3))
            .andExpect(jsonPath("$.metrics.participationRate.numerator").value(3))
            .andExpect(jsonPath("$.metrics.participationRate.denominator").value(4))
            .andExpect(jsonPath("$.metrics.participationRate.percent").value(75.0))
            .andExpect(jsonPath("$.metrics.attendanceCompletion.percent").value(100.0));
        mvc.perform(get("/api/v1/campaigns/" + EMPTY + "/report").header("Authorization", bearer(ADMIN)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.metrics.participationRate.denominator").value(0))
            .andExpect(jsonPath("$.metrics.participationRate.percent").value(nullValue()))
            .andExpect(jsonPath("$.metrics.attendanceCompletion.percent").value(nullValue()));
    }

    @Test
    @DisplayName("T18/AC06: không token, TNV hoặc điều phối không được giao đều bị chặn ở API nội bộ")
    void internalApisRequirePermission() throws Exception {
        mvc.perform(get("/api/v1/campaigns/" + CAMPAIGN + "/report")).andExpect(status().isUnauthorized());
        for (UUID actor : new UUID[] {USER, OUTSIDER}) {
            mvc.perform(get("/api/v1/campaigns/" + CAMPAIGN + "/report").header("Authorization", bearer(actor)))
                .andExpect(status().isForbidden());
            mvc.perform(post("/api/v1/campaigns/" + CAMPAIGN + "/report-snapshots")
                    .header("Authorization", bearer(actor)).header("Idempotency-Key", UUID.randomUUID().toString()))
                .andExpect(status().isForbidden());
        }
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM report_snapshots", Integer.class));
    }

    @Test
    @DisplayName("AC01: client gửi kèm số tổng bị từ chối; thiếu Idempotency-Key bị từ chối")
    void clientTotalsAndMissingKeyAreRejected() throws Exception {
        command("/api/v1/campaigns/" + CAMPAIGN + "/report-snapshots", "{\"uniqueVolunteers\":999}", UUID.randomUUID().toString())
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));
        mvc.perform(post("/api/v1/campaigns/" + CAMPAIGN + "/report-snapshots").header("Authorization", bearer(ADMIN)))
            .andExpect(status().isBadRequest());
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM report_snapshots", Integer.class));
    }

    @Test
    @DisplayName("T17/AC03/AC04/AC06: điểm danh đổi sau khi tạo DRAFT không sửa snapshot; chỉ đúng version được công bố; public chỉ thấy PUBLISHED")
    void snapshotIsFrozenAndPublishRequiresViewedVersion() throws Exception {
        JsonNode snapshot = draft();
        assertEquals(1, snapshot.get("schemaVersion").asInt());
        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN + "/reports")).andExpect(status().isNotFound());

        raw("UPDATE attendances SET status='PRESENT' WHERE user_id=? AND shift_id=?", PEOPLE[2], S1);
        mvc.perform(get("/api/v1/campaigns/" + CAMPAIGN + "/report").header("Authorization", bearer(ADMIN)))
            .andExpect(jsonPath("$.metrics.participationRate.percent").value(100.0));

        int version = snapshot.get("version").asInt();
        publish(snapshot, version + 1, UUID.randomUUID().toString())
            .andExpect(status().isConflict()).andExpect(jsonPath("$.error").value("STALE_VERSION"));
        publish(snapshot, version, UUID.randomUUID().toString())
            .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PUBLISHED"))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(75.0));

        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN + "/reports"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(snapshot.get("id").asText()))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(75.0))
            .andExpect(jsonPath("$.withdrawalReason").doesNotExist())
            .andExpect(jsonPath("$.payload.registrations").doesNotExist());
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM audit_logs WHERE action='PUBLISH_REPORT_SNAPSHOT'", Integer.class));
    }

    @Test
    @DisplayName("T12/AC08: mở lại một ca làm chỉ số hiện hành loại ca đó; snapshot đã công bố giữ nguyên, bản mới thay bản cũ")
    void reopenedShiftLeavesPublishedSnapshotUntouched() throws Exception {
        JsonNode first = draft();
        publish(first, first.get("version").asInt(), UUID.randomUUID().toString()).andExpect(status().isOk());

        raw("UPDATE shifts SET attendance_closed_at = NULL WHERE id = ?", S2);
        mvc.perform(get("/api/v1/campaigns/" + CAMPAIGN + "/report").header("Authorization", bearer(ADMIN)))
            .andExpect(jsonPath("$.metrics.participationRate.denominator").value(3))
            .andExpect(jsonPath("$.metrics.participationRate.percent").value(66.7))
            .andExpect(jsonPath("$.metrics.attendanceCompletion.percent").value(50.0));
        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN + "/reports"))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(75.0));

        JsonNode second = draft();
        publish(second, second.get("version").asInt(), UUID.randomUUID().toString()).andExpect(status().isOk());
        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN + "/reports"))
            .andExpect(jsonPath("$.id").value(second.get("id").asText()))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(66.7));
        assertEquals("WITHDRAWN", jdbc.queryForObject("SELECT status FROM report_snapshots WHERE id = ?::uuid", String.class, first.get("id").asText()));
    }

    @Test
    @DisplayName("AC07: thu hồi cần lý do, có audit và API public không trả bản WITHDRAWN")
    void withdrawRequiresReasonAndHidesFromPublic() throws Exception {
        JsonNode snapshot = draft();
        JsonNode published = json.readTree(publish(snapshot, snapshot.get("version").asInt(), UUID.randomUUID().toString())
            .andReturn().getResponse().getContentAsString());
        String path = "/api/v1/report-snapshots/" + snapshot.get("id").asText() + "/withdraw";
        command(path, "{\"reason\":\"  \"}", UUID.randomUUID().toString()).andExpect(status().isBadRequest());
        command(path, "{\"reason\":\"Sai số liệu ca 1\",\"expectedVersion\":" + published.get("version").asInt() + "}", UUID.randomUUID().toString())
            .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("WITHDRAWN"))
            .andExpect(jsonPath("$.withdrawalReason").value("Sai số liệu ca 1"));
        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN + "/reports")).andExpect(status().isNotFound());
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM audit_logs WHERE action='WITHDRAW_REPORT_SNAPSHOT'", Integer.class));
        publish(snapshot, published.get("version").asInt(), UUID.randomUUID().toString())
            .andExpect(status().isConflict()).andExpect(jsonPath("$.error").value("INVALID_REPORT_STATE"));
    }

    @Test
    @DisplayName("Mục 2.2: cùng key phát lại kết quả, không tạo bản thứ hai; key dùng lại cho lệnh khác ⇒ KEY_REUSED")
    void idempotencyReplaysAndRejectsReuse() throws Exception {
        String key = UUID.randomUUID().toString();
        String a = command("/api/v1/campaigns/" + CAMPAIGN + "/report-snapshots", null, key).andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        String b = command("/api/v1/campaigns/" + CAMPAIGN + "/report-snapshots", null, key).andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        assertEquals(json.readTree(a).get("id"), json.readTree(b).get("id"));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM report_snapshots", Integer.class));
        publish(json.readTree(a), 0, key).andExpect(status().isConflict()).andExpect(jsonPath("$.error").value("KEY_REUSED"));
    }

    @Test
    @DisplayName("Công bố bị chặn khi chưa có ca nào chốt điểm danh")
    void publishNeedsClosedShift() throws Exception {
        raw("UPDATE shifts SET attendance_closed_at = NULL WHERE campaign_id = ?", CAMPAIGN);
        JsonNode snapshot = draft();
        publish(snapshot, snapshot.get("version").asInt(), UUID.randomUUID().toString())
            .andExpect(status().isConflict()).andExpect(jsonPath("$.error").value("INVALID_REPORT_STATE"));
    }
}
