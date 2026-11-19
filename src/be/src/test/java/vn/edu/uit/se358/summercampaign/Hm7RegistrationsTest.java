package vn.edu.uit.se358.summercampaign;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;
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
class Hm7RegistrationsTest {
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

    private String url(UUID id) { return "/api/v1/coordinator/campaigns/" + id + "/registrations"; }

    private JsonNode list(UUID actor, String path, int expected) throws Exception {
        var response = mvc.perform(get(path).header("Authorization", "Bearer " + Hm1IntegrationTest.token(actor)))
                .andExpect(status().is(expected)).andReturn().getResponse();
        return json.readTree(response.getContentAsByteArray());
    }

    private void history(UUID campaignId, UUID shiftId, int count) {
        jdbc.update("""
                INSERT INTO registrations(user_id,campaign_id,shift_id,status,cancellation_reason)
                SELECT ?,?,?,'CANCELLED','test' FROM generate_series(1,?)
                """, USER, campaignId, shiftId, count);
    }

    @Test void permissionAndShiftScope() throws Exception {
        UUID foreignShift = shift(other, 7);
        mvc.perform(get(url(campaign))).andExpect(status().isUnauthorized());
        list(USER, url(campaign), 403);
        jdbc.update("UPDATE profiles SET role='COORDINATOR' WHERE id=?", SECOND);
        jdbc.update("INSERT INTO coordinator_assignments(campaign_id,coordinator_id,assigned_by) VALUES (?,?,?)",
                campaign, SECOND, ADMIN);
        list(SECOND, url(other), 403);
        list(SECOND, url(campaign) + "?shiftId=" + foreignShift, 404);
        history(other, foreignShift, 1);
        assertEquals(0, list(SECOND, url(campaign), 200).get("total").asInt());
        list(ADMIN, url(UUID.randomUUID()), 404);
    }

    @Test void completeAllowlistedSnapshotAndExactLimit() throws Exception {
        UUID first = shift(campaign, 7);
        UUID second = shift(campaign, 8);
        history(campaign, first, 200);
        var data = list(ADMIN, url(campaign), 200);
        assertTrue(data.get("shiftId").isNull());
        java.time.OffsetDateTime.parse(data.get("dataAsOf").asText());
        assertEquals(200, data.get("items").size());
        assertEquals(200, data.get("total").asInt());
        Set<String> fields = new HashSet<>();
        data.get("items").get(0).fieldNames().forEachRemaining(fields::add);
        assertEquals(Set.of("registrationId","shiftId","shiftName","shiftStartTime","shiftEndTime",
                "volunteerName","email","phone","status","registeredAt"), fields);
        history(campaign, second, 1);
        var error = list(ADMIN, url(campaign), 409);
        assertEquals("EXPORT_LIMIT_EXCEEDED", error.get("error").asText());
        assertEquals(201, error.at("/details/total").asInt());
        assertEquals(200, error.at("/details/limit").asInt());
        var filtered = list(ADMIN, url(campaign) + "?shiftId=" + second, 200);
        assertEquals(second.toString(), filtered.at("/items/0/shiftId").asText());
        assertEquals(1, filtered.get("total").asInt());
    }

    @Test void exportReadsOneSnapshotWhileRegistrationsChange() throws Exception {
        UUID id = shift(campaign, 7);
        history(campaign, id, 25);
        try (var pool = java.util.concurrent.Executors.newSingleThreadExecutor();
             var connection = jdbc.getDataSource().getConnection()) {
            connection.setAutoCommit(false);
            try (var lock = connection.createStatement()) {
                lock.execute("LOCK TABLE registrations IN ACCESS EXCLUSIVE MODE");
                int pid;
                try (var row = lock.executeQuery("SELECT pg_backend_pid()")) { row.next(); pid = row.getInt(1); }
                var reading = pool.submit(() -> list(ADMIN, url(campaign), 200));
                long timeout = System.nanoTime() + java.util.concurrent.TimeUnit.SECONDS.toNanos(15);
                while (jdbc.queryForObject("SELECT count(*) FROM pg_stat_activity WHERE ?=ANY(pg_blocking_pids(pid))",
                        Integer.class, pid) == 0) {
                    assertTrue(System.nanoTime() < timeout, "Reader did not reach registrations");
                    Thread.sleep(20);
                }
                try (var add = connection.prepareStatement("""
                        INSERT INTO registrations(campaign_id,shift_id,user_id,status,cancellation_reason)
                        VALUES (?,?,?,'CANCELLED','test')
                        """)) {
                    add.setObject(1, campaign);
                    add.setObject(2, id);
                    add.setObject(3, USER);
                    add.executeUpdate();
                }
                connection.commit();
                var snapshot = reading.get(15, java.util.concurrent.TimeUnit.SECONDS);
                assertEquals(25, snapshot.get("total").asInt());
                assertEquals(25, snapshot.get("items").size());
            } finally { connection.rollback(); }
        }
        assertEquals(26, list(ADMIN, url(campaign), 200).get("total").asInt());
    }
}
