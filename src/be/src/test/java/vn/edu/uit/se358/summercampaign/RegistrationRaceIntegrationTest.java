package vn.edu.uit.se358.summercampaign;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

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
 * #44 (L-21): hai TNV cùng giành chỗ cuối của ca. Không dùng @Transactional ở lớp test để hai yêu cầu commit thật
 * và tranh khóa như trên máy chủ; mỗi lớp test dùng một PostgreSQL nhúng riêng.
 */
@SpringBootTest
@AutoConfigureMockMvc
public class RegistrationRaceIntegrationTest {

    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID SECOND = Hm2IntegrationTest.COORD;
    static final UUID CAMPAIGN = UUID.fromString("c0000000-0000-0000-0000-0000000000b1");

    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private ObjectMapper json;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) throws Exception {
        Hm1IntegrationTest.properties(registry);
    }

    @AfterAll
    static void close() throws Exception {
        Hm1IntegrationTest.stop();
    }

    @BeforeEach
    void setup() {
        // Cần hồ sơ thứ hai chỉ có trong schema Supabase (-Dtest.supabaseSchema=true).
        Assumptions.assumeTrue(Boolean.getBoolean("test.supabaseSchema"), "cần -Dtest.supabaseSchema=true");
        jdbc.execute("TRUNCATE audit_logs, request_records, attendances, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");
        jdbc.update("UPDATE profiles SET role = 'PRIMARY_COORDINATOR', status = 'ACTIVE' WHERE id = ?", ADMIN);
        jdbc.update("UPDATE profiles SET role = 'VOLUNTEER', status = 'ACTIVE' WHERE id = ?", USER);
        jdbc.update("""
            INSERT INTO profiles (id, email, full_name, role) VALUES (?, 'race@example.test', 'TNV thứ hai', 'VOLUNTEER')
            ON CONFLICT (id) DO UPDATE SET role = 'VOLUNTEER', status = 'ACTIVE'
        """, SECOND);
        jdbc.update("""
            INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by, version)
            VALUES (?, 'KTRACE', 'Chiến dịch giành chỗ', 'Bến Tre', '2028-07-01', '2028-07-31', 'PUBLISHED', ?, 0)
        """, CAMPAIGN, ADMIN);
    }

    private UUID lastSeatShift(int hour) {
        UUID id = UUID.randomUUID();
        jdbc.update("""
            INSERT INTO shifts (id, campaign_id, name, location, start_time, end_time,
                                registration_open_at, registration_close_at, transfer_cancel_deadline,
                                capacity, status, version)
            VALUES (?, ?, 'Ca một chỗ', 'Bến Tre', ?::timestamptz, ?::timestamptz,
                    '2026-01-01T00:00:00+07:00', '2028-07-09T18:00:00+07:00', '2028-07-09T18:00:00+07:00', 1, 'SCHEDULED', 0)
        """, id, CAMPAIGN, "2028-07-10T%02d:00:00+07:00".formatted(hour), "2028-07-10T%02d:30:00+07:00".formatted(hour));
        return id;
    }

    private MvcResult register(UUID actor, UUID shift, String key) throws Exception {
        return mvc.perform(post("/api/v1/registrations")
                .header("Authorization", "Bearer " + Hm1IntegrationTest.token(actor))
                .header("Idempotency-Key", key)
                .contentType("application/json")
                .content("{\"campaignId\":\"" + CAMPAIGN + "\",\"shiftId\":\"" + shift + "\"}"))
            .andReturn();
    }

    @Test
    @DisplayName("#44: hai TNV giành chỗ cuối cùng lúc -> một confirmed, một FULL, không có 500")
    void lastSeatRaceReturnsFullInsteadOfServerError() throws Exception {
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            // Lặp nhiều ca để hai yêu cầu chắc chắn có lần chồng lên nhau.
            for (int round = 0; round < 6; round++) {
                UUID shift = lastSeatShift(7 + round);
                CountDownLatch start = new CountDownLatch(1);
                List<String> keys = List.of(UUID.randomUUID().toString(), UUID.randomUUID().toString());
                List<UUID> actors = List.of(USER, SECOND);
                List<Future<MvcResult>> futures = new ArrayList<>();
                for (int i = 0; i < 2; i++) {
                    int idx = i;
                    futures.add(executor.submit(() -> { start.await(); return register(actors.get(idx), shift, keys.get(idx)); }));
                }
                start.countDown();
                List<String> outcomes = new ArrayList<>();
                String loserKey = null;
                UUID loser = null;
                for (int i = 0; i < 2; i++) {
                    MvcResult result = futures.get(i).get(30, TimeUnit.SECONDS);
                    assertEquals(200, result.getResponse().getStatus(), "vòng " + round + ": " + result.getResponse().getContentAsString());
                    JsonNode body = json.readTree(result.getResponse().getContentAsString());
                    String status = body.get("status").asText();
                    outcomes.add("rejected".equals(status) ? "rejected:" + body.get("code").asText() : status);
                    if ("rejected".equals(status)) { loserKey = keys.get(i); loser = actors.get(i); }
                }
                assertEquals(List.of("confirmed", "rejected:FULL"), outcomes.stream().sorted().toList(), "vòng " + round);
                assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM registrations WHERE shift_id = ? AND status = 'CONFIRMED'", Integer.class, shift));

                // Gửi lại cùng khoá: phát lại đúng FULL, không tạo đăng ký hay Attendance.
                JsonNode replay = json.readTree(register(loser, shift, loserKey).getResponse().getContentAsString());
                assertEquals("FULL", replay.get("code").asText());
                assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM registrations WHERE shift_id = ?", Integer.class, shift));
                assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM attendances WHERE shift_id = ?", Integer.class, shift));
            }
        } finally {
            executor.shutdownNow();
        }
    }
}
