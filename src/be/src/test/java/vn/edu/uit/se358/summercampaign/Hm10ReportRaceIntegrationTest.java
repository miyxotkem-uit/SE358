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
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/**
 * HM10 (#11): gửi lại đồng thời cùng Idempotency-Key. Không dùng @Transactional ở lớp test để hai yêu cầu commit thật
 * và tranh khóa như trên máy chủ; lớp test dùng PostgreSQL nhúng riêng.
 */
@SpringBootTest
@AutoConfigureMockMvc
class Hm10ReportRaceIntegrationTest {
    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID CAMPAIGN = UUID.fromString("c1000000-0000-0000-0000-0000000000e1");
    static final UUID SHIFT = UUID.fromString("f1000000-0000-0000-0000-0000000000e1");

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @Autowired TransactionTemplate tx;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) throws Exception {
        Hm1IntegrationTest.properties(registry);
    }

    @AfterAll
    static void close() throws Exception {
        Hm1IntegrationTest.stop();
    }

    @BeforeEach
    void seed() {
        tx.executeWithoutResult(s -> {
            jdbc.execute("TRUNCATE audit_logs, request_records, report_snapshots, attendances, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");
            jdbc.update("UPDATE profiles SET role='PRIMARY_COORDINATOR', status='ACTIVE' WHERE id=?", ADMIN);
            // Ca đã qua và đã chốt chỉ dựng được khi tạm tắt trigger nghiệp vụ (trong giao dịch này).
            jdbc.execute("SET LOCAL session_replication_role = replica");
            jdbc.update("INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by) VALUES (?, 'BC-R', 'Chiến dịch báo cáo', 'Cần Giờ', '2026-01-01', '2026-12-31', 'PUBLISHED', ?)",
                CAMPAIGN, ADMIN);
            jdbc.update("""
                INSERT INTO shifts (id, campaign_id, name, location, start_time, end_time, registration_open_at, registration_close_at,
                                    transfer_cancel_deadline, capacity, status, attendance_closed_at)
                VALUES (?, ?, 'Ca chốt', 'Cần Giờ', '2026-06-01T07:00:00+07:00', '2026-06-01T11:00:00+07:00', '2026-01-01T00:00:00+07:00',
                        '2026-06-01T06:00:00+07:00', '2026-06-01T06:00:00+07:00', 10, 'COMPLETED', '2026-06-01T12:00:00+07:00')
                """, SHIFT, CAMPAIGN);
        });
    }

    MvcResult command(String path, String body, String key) throws Exception {
        var request = post(path).header("Authorization", "Bearer " + Hm1IntegrationTest.token(ADMIN)).header("Idempotency-Key", key);
        if (body != null) request = request.contentType(MediaType.APPLICATION_JSON).content(body);
        return mvc.perform(request).andReturn();
    }

    /** Gửi cùng lệnh, cùng key từ hai luồng cùng lúc; cả hai phải nhận 200 với cùng nội dung. */
    List<JsonNode> twice(ExecutorService executor, String path, String body, String key) throws Exception {
        CountDownLatch start = new CountDownLatch(1);
        List<Future<MvcResult>> futures = new ArrayList<>();
        for (int i = 0; i < 2; i++)
            futures.add(executor.submit(() -> { start.await(); return command(path, body, key); }));
        start.countDown();
        List<JsonNode> out = new ArrayList<>();
        for (Future<MvcResult> f : futures) {
            MvcResult r = f.get(30, TimeUnit.SECONDS);
            assertEquals(200, r.getResponse().getStatus(), r.getResponse().getContentAsString());
            out.add(json.readTree(r.getResponse().getContentAsString()));
        }
        assertEquals(out.get(0), out.get(1));
        return out;
    }

    int count(String sql, Object... args) {
        return jdbc.queryForObject(sql, Integer.class, args);
    }

    @Test
    @DisplayName("AC08: gửi lại đồng thời cùng key khi tạo nháp và công bố -> cùng kết quả, đúng một thay đổi và một audit")
    void concurrentRetrySameKeyReplaysOnce() throws Exception {
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            // Lặp nhiều vòng để hai yêu cầu chắc chắn có lần chồng lên nhau.
            for (int round = 0; round < 5; round++) {
                String createKey = UUID.randomUUID().toString();
                JsonNode draft = twice(executor, "/api/v1/campaigns/" + CAMPAIGN + "/report-snapshots", null, createKey).get(0);
                assertEquals(round + 1, count("SELECT count(*) FROM report_snapshots WHERE campaign_id=?", CAMPAIGN), "vòng " + round);
                assertEquals(round + 1, count("SELECT count(*) FROM audit_logs WHERE action='CREATE_REPORT_SNAPSHOT'"), "vòng " + round);
                assertEquals(1, count("SELECT count(*) FROM request_records WHERE request_key=?", createKey));

                String publishKey = UUID.randomUUID().toString();
                JsonNode published = twice(executor, "/api/v1/report-snapshots/" + draft.get("id").asText() + "/publish",
                    "{\"expectedVersion\":" + draft.get("version").asInt() + "}", publishKey).get(0);
                assertEquals("PUBLISHED", published.get("status").asText());
                assertEquals(round + 1, count("SELECT count(*) FROM audit_logs WHERE action='PUBLISH_REPORT_SNAPSHOT'"), "vòng " + round);
                assertEquals(1, count("SELECT count(*) FROM request_records WHERE request_key=?", publishKey));
                assertEquals(1, count("SELECT count(*) FROM report_snapshots WHERE campaign_id=? AND status='PUBLISHED'", CAMPAIGN));

                String withdrawKey = UUID.randomUUID().toString();
                JsonNode withdrawn = twice(executor, "/api/v1/report-snapshots/" + published.get("id").asText() + "/withdraw",
                    "{\"reason\":\"Thu hồi thử\",\"expectedVersion\":" + published.get("version").asInt() + "}", withdrawKey).get(0);
                assertEquals("WITHDRAWN", withdrawn.get("status").asText());
                assertEquals(1, count("SELECT count(*) FROM request_records WHERE request_key=?", withdrawKey));
            }
        } finally {
            executor.shutdownNow();
        }
    }
}
