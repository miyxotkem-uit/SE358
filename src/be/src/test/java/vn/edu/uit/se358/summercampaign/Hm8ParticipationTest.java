package vn.edu.uit.se358.summercampaign;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;
import java.util.concurrent.*;
import java.sql.Connection;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class Hm8ParticipationTest {
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID SECOND = Hm2IntegrationTest.COORD;
    final UUID campaign = UUID.randomUUID();
    final UUID other = UUID.randomUUID();
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;

    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry) throws Exception {
        Hm1IntegrationTest.properties(registry);
    }
    @AfterAll static void close() throws Exception { Hm1IntegrationTest.stop(); }

    @BeforeEach void setup() {
        jdbc.execute("TRUNCATE audit_logs, request_records, campaigns CASCADE");
        for (UUID id : List.of(campaign, other)) {
            jdbc.update("""
                    INSERT INTO campaigns(id,code,title,location,start_date,end_date,status,created_by)
                    VALUES (?, ?, 'Test','Test',current_date-2,current_date+10,'PUBLISHED',?)
                    """, id, id.toString(), ADMIN);
        }
    }

    UUID shift(UUID campaignId, int hour) {
        UUID id = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO shifts(id,campaign_id,name,location,start_time,end_time,registration_open_at,
                    registration_close_at,transfer_cancel_deadline,capacity)
                VALUES (?,?,'Test','Test',current_date+3+make_interval(hours=>?),
                    current_date+3+make_interval(hours=>?),now()-interval '1 day',
                    now()+interval '1 day',now()+interval '1 day',1)
                """, id, campaignId, hour, hour+1);
        return id;
    }

    record Reply(int status, JsonNode body) {}

    Reply postJson(UUID actor, String path, String key, Map<String, ?> body) throws Exception {
        var response = mvc.perform(post("/api/v1/" + path)
                .header("Authorization", "Bearer " + Hm1IntegrationTest.token(actor))
                .header("Idempotency-Key", key).contentType("application/json").content(json.writeValueAsBytes(body)))
                .andReturn().getResponse();
        return new Reply(response.getStatus(), json.readTree(response.getContentAsByteArray()));
    }

    String key() { return UUID.randomUUID().toString(); }
    Reply register(UUID actor, UUID campaignId, UUID shiftId) throws Exception {
        return postJson(actor, "registrations", key(), Map.of("campaignId", campaignId, "shiftId", shiftId));
    }
    UUID source(UUID actor, UUID id) throws Exception {
        var result = register(actor, campaign, id);
        assertEquals("confirmed", result.body().path("status").asText(), result.toString());
        return UUID.fromString(result.body().at("/snapshot/registration/id").asText());
    }
    Reply change(UUID actor, UUID registration, UUID target, String key) throws Exception {
        String path = "registrations/" + registration + (target == null ? "/cancel" : "/transfer");
        return postJson(actor, path, key, target == null ? Map.of() : Map.of("targetShiftId", target));
    }
    long count(String sql, Object... args) { return jdbc.queryForObject(sql, Long.class, args); }
    String state(UUID id) { return jdbc.queryForObject("SELECT status FROM registrations WHERE id=?", String.class, id); }

    @Test void t15TransferHistoryAndReplay() throws Exception {
        UUID from = shift(campaign, 7);
        UUID id = source(USER, from);
        UUID to = shift(campaign, 7); // Overlap with the source alone is allowed.
        String key = key();
        Reply first = change(USER, id, to, key);
        assertEquals(200, first.status(), first.toString());
        assertEquals(first, change(USER, id, to, key));
        assertEquals("KEY_REUSED", change(USER, id, null, key).body().path("error").asText());
        assertEquals("REGISTRATION_NOT_ACTIVE", change(USER, id, to, key()).body().path("error").asText());
        var newId = UUID.fromString(first.body().get("transferredToId").asText());
        assertEquals("CONFIRMED", state(newId));
        assertEquals(1, count("SELECT count(*) FROM attendances WHERE registration_id=? AND status='UNMARKED'", newId));
        assertEquals(1, count("SELECT count(*) FROM audit_logs WHERE action='HM8_TRANSFER' AND target_id=?", id));
        var response = mvc.perform(get("/api/v1/me/registrations").header("Authorization",
                "Bearer " + Hm1IntegrationTest.token(USER))).andExpect(status().isOk()).andReturn().getResponse();
        var rows = json.readTree(response.getContentAsByteArray());
        assertEquals(2, rows.size());
        for (var row : rows) {
            if (row.get("id").asText().equals(id.toString())) {
                assertEquals(newId.toString(), row.get("transferredToId").asText());
                assertEquals("TRANSFERRED", row.get("status").asText());
            } else assertEquals(id.toString(), row.get("transferredFromId").asText());
        }
    }

    @Test void t07CancelOnceAndRegisterAgain() throws Exception {
        UUID from = shift(campaign, 7);
        UUID id = source(USER, from);
        String key = key();
        Reply cancelled = change(USER, id, null, key);
        assertEquals(200, cancelled.status());
        assertEquals(cancelled, change(USER, id, null, key));
        assertEquals(409, change(USER, id, null, key()).status());
        assertEquals("CANCELLED", state(id));
        assertEquals(1, count("SELECT count(*) FROM attendances WHERE shift_id=?", from));
        assertEquals(1, count("SELECT count(*) FROM audit_logs WHERE target_id=?", id));
        assertNotEquals(id, source(USER, from));
    }

    @Test void t05FullConflictAndForeignCampaignPreserveSource() throws Exception {
        UUID id = source(USER, shift(campaign, 7));
        UUID full = shift(campaign, 8);
        source(SECOND, full);
        assertEquals("FULL", change(USER, id, full, key()).body().path("error").asText());
        UUID foreign = shift(other, 9);
        register(USER, other, foreign);
        assertEquals("INVALID_TARGET", change(USER, id, foreign, key()).body().path("error").asText());
        UUID conflict = shift(campaign, 9);
        assertEquals("CONFLICT", change(USER, id, conflict, key()).body().path("error").asText());
        assertEquals("CONFIRMED", state(id));
        assertEquals(0, count("SELECT count(*) FROM registrations WHERE shift_id=?", conflict));
    }

    @Test void t11OwnerRequiredForCalendarMutationAndReplay() throws Exception {
        UUID id = source(USER, shift(campaign, 7));
        String key = key();
        assertEquals(404, change(SECOND, id, null, key).status());
        assertEquals(404, change(SECOND, id, shift(campaign, 8), key).status());
        mvc.perform(get("/api/v1/me/registrations").header("X-User-Id", USER.toString())
                .header("Authorization", "Bearer " + Hm1IntegrationTest.token(SECOND)))
                .andExpect(status().isOk()).andExpect(content().json("[]"));
        assertEquals(200, change(USER, id, null, key).status());
        jdbc.update("UPDATE profiles SET status='INACTIVE' WHERE id=?", USER);
        try { assertEquals(403, change(USER, id, null, key).status()); }
        finally { jdbc.update("UPDATE profiles SET status='ACTIVE' WHERE id=?", USER); }
    }

    @Test void t09DatabaseFailureRollsBackBothEnds() throws Exception {
        UUID id = source(USER, shift(campaign, 7));
        UUID to = shift(campaign, 8);
        // Fail after creating the destination and its attendance, during the source update.
        jdbc.execute("ALTER TABLE registrations ADD CONSTRAINT test_reject_transfer CHECK(status <> 'TRANSFERRED')");
        try {
            assertEquals(409, change(USER, id, to, key()).status());
        } finally {
            jdbc.execute("ALTER TABLE registrations DROP CONSTRAINT test_reject_transfer");
        }
        assertEquals("CONFIRMED", state(id));
        assertEquals(0, count("SELECT count(*) FROM registrations WHERE shift_id=?", to));
        assertEquals(0, count("SELECT count(*) FROM attendances WHERE shift_id=?", to));
        assertEquals(0, count("SELECT count(*) FROM request_records WHERE action_type='HM8_TRANSFER'"));
    }

    @Test void t10DeadlineUsesTimeAfterLockWait() throws Exception {
        UUID from = shift(campaign, 7);
        UUID id = source(USER, from);
        Reply result = changeWhileShiftIsLocked(from, () -> change(USER, id, null, key()),
                "UPDATE shifts SET transfer_cancel_deadline=clock_timestamp() WHERE id=?");
        assertEquals("DEADLINE_PASSED", result.body().path("error").asText());
        assertEquals("CONFIRMED", state(id));
    }

    @Test void transferSucceedsWhenDestinationOpensDuringLockWait() throws Exception {
        UUID id = source(USER, shift(campaign, 7));
        UUID target = shift(campaign, 9);
        jdbc.update("UPDATE shifts SET registration_open_at=clock_timestamp()+interval '1 hour' WHERE id=?", target);

        Reply result = changeWhileShiftIsLocked(target, () -> change(USER, id, target, key()),
                "UPDATE shifts SET registration_open_at=clock_timestamp() WHERE id=?");
        assertEquals(200, result.status(), result.toString());
        assertEquals("TRANSFERRED", state(id));
        UUID destination = UUID.fromString(result.body().get("transferredToId").asText());
        assertEquals("CONFIRMED", state(destination));
        assertEquals(1, count("SELECT count(*) FROM attendances WHERE registration_id=? AND status='UNMARKED'", destination));
    }

    private Reply changeWhileShiftIsLocked(UUID shiftId, Callable<Reply> change, String updateShift) throws Exception {
        try (var pool = Executors.newSingleThreadExecutor();
             Connection c = jdbc.getDataSource().getConnection()) {
            c.setAutoCommit(false);
            try {
                int pid;
                try (var q = c.prepareStatement("SELECT pg_backend_pid() FROM shifts WHERE id=? FOR UPDATE")) {
                    q.setObject(1, shiftId);
                    try (var row = q.executeQuery()) { assertTrue(row.next()); pid = row.getInt(1); }
                }
                var waiting = pool.submit(change);
                long until = System.nanoTime() + TimeUnit.SECONDS.toNanos(15);
                while (count("SELECT count(*) FROM pg_stat_activity WHERE ?=ANY(pg_blocking_pids(pid))", pid) == 0) {
                    assertTrue(System.nanoTime() < until, "Request did not reach the held shift lock");
                    Thread.sleep(20);
                }
                try (var q = c.prepareStatement(updateShift)) {
                    q.setObject(1, shiftId);
                    q.executeUpdate();
                }
                c.commit();
                return waiting.get(15, TimeUnit.SECONDS);
            } finally { c.rollback(); }
        }
    }

    List<Reply> race(Callable<Reply> left, Callable<Reply> right) throws Exception {
        try (var pool = Executors.newFixedThreadPool(2)) {
            var start = new CountDownLatch(1);
            var a = pool.submit(() -> { start.await(); return left.call(); });
            var b = pool.submit(() -> { start.await(); return right.call(); });
            start.countDown();
            return List.of(a.get(20, TimeUnit.SECONDS), b.get(20, TimeUnit.SECONDS));
        }
    }

    @Test void t06TransferAndRegisterCompeteForLastSeat() throws Exception {
        UUID id = source(USER, shift(campaign, 7));
        UUID to = shift(campaign, 9);
        var result = race(() -> change(USER, id, to, key()), () -> register(SECOND, campaign, to));
        boolean moved = result.get(0).status() == 200;
        assertEquals(moved ? "FULL" : "confirmed", moved ? result.get(1).body().path("code").asText()
                : result.get(1).body().path("status").asText());
        if (!moved) assertEquals("FULL", result.get(0).body().path("error").asText());
        assertEquals(moved ? "TRANSFERRED" : "CONFIRMED", state(id));
        assertEquals(1, count("SELECT count(*) FROM registrations WHERE shift_id=? AND status='CONFIRMED'", to));
    }

    @Test void t14TransferAndOverlappingRegistrationAcrossCampaigns() throws Exception {
        UUID id = source(USER, shift(campaign, 7));
        UUID to = shift(campaign, 9);
        UUID cross = shift(other, 9);
        var result = race(() -> change(USER, id, to, key()), () -> register(USER, other, cross));
        boolean moved = result.get(0).status() == 200;
        assertEquals(moved ? "rejected" : "confirmed", result.get(1).body().path("status").asText());
        assertEquals(moved ? "TRANSFERRED" : "CONFIRMED", state(id));
        assertEquals(1, count("SELECT count(*) FROM registrations WHERE shift_id IN (?,?) AND status='CONFIRMED'", to, cross));
    }

    @Test void concurrentRetriesShareReceiptAndRejectDifferentPayload() throws Exception {
        UUID id = source(USER, shift(campaign, 7));
        UUID to = shift(campaign, 8);
        String key = key();
        var results = race(() -> change(USER, id, to, key), () -> change(USER, id, to, key));
        assertEquals(200, results.getFirst().status());
        assertEquals(results.getFirst(), results.getLast());
        assertEquals(1, count("SELECT count(*) FROM request_records WHERE actor_id=? AND request_key=?", USER, key));
        assertEquals(1, count("SELECT count(*) FROM audit_logs WHERE target_id=?", id));
        var changed = change(USER, id, shift(campaign, 10), key);
        assertEquals(409, changed.status());
        assertEquals("KEY_REUSED", changed.body().path("error").asText());
    }
}
