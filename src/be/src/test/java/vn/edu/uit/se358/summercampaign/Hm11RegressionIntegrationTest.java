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

import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * #12 (HM11): Hồi quy tích hợp F01–F07 và bổ sung các ca T02, T03, T04, T08, T10(F04), T11(F04), T13(F02), T18, S1
 * trên PostgreSQL nhúng thật (không dùng @Transactional ở cấp lớp để các luồng tranh khóa commit độc lập).
 */
@SpringBootTest
@AutoConfigureMockMvc
class Hm11RegressionIntegrationTest {
    private static final ZoneId VN = ZoneId.of("Asia/Ho_Chi_Minh");

    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID COORD = Hm2IntegrationTest.COORD;
    static final UUID SECOND_VOL = Hm2IntegrationTest.SECOND;
    static final UUID OUTSIDER = UUID.fromString("a3000000-0000-0000-0000-0000000000c1");
    static final UUID CAMPAIGN_A = UUID.fromString("c3000000-0000-0000-0000-000000000001");
    static final UUID CAMPAIGN_B = UUID.fromString("c3000000-0000-0000-0000-000000000002");

    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private TransactionTemplate tx;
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
    void resetSeed() {
        inReplicaTx(() -> {
            jdbc.execute("TRUNCATE audit_logs, request_records, report_snapshots, attendances, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");
            jdbc.update("UPDATE profiles SET role='PRIMARY_COORDINATOR', status='ACTIVE' WHERE id=?", ADMIN);
            jdbc.update("UPDATE profiles SET role='VOLUNTEER', status='ACTIVE' WHERE id=?", USER);
            jdbc.update("UPDATE profiles SET role='COORDINATOR', status='ACTIVE' WHERE id=?", COORD);
            jdbc.update("UPDATE profiles SET role='VOLUNTEER', status='ACTIVE' WHERE id=?", SECOND_VOL);
            jdbc.update("""
                INSERT INTO profiles (id, email, full_name, role, status)
                VALUES (?, 'outsider.hm11@example.com', 'Điều phối ngoài phạm vi', 'COORDINATOR', 'ACTIVE')
                ON CONFLICT (id) DO UPDATE SET role='COORDINATOR', status='ACTIVE'
                """, OUTSIDER);
            jdbc.update("""
                INSERT INTO campaigns (id, code, title, description, location, start_date, end_date, status, created_by)
                VALUES (?, 'HM11-A', 'Chiến dịch hồi quy A', 'Mô tả A', 'Bến Tre', CURRENT_DATE - 10, CURRENT_DATE + 30, 'PUBLISHED', ?),
                       (?, 'HM11-B', 'Chiến dịch hồi quy B', 'Mô tả B', 'Cần Giờ', CURRENT_DATE - 10, CURRENT_DATE + 30, 'PUBLISHED', ?)
                """, CAMPAIGN_A, ADMIN, CAMPAIGN_B, ADMIN);
            jdbc.update("INSERT INTO coordinator_assignments (campaign_id, coordinator_id, assigned_by) VALUES (?, ?, ?)",
                CAMPAIGN_A, COORD, ADMIN);
            jdbc.update("INSERT INTO coordinator_assignments (campaign_id, coordinator_id, assigned_by) VALUES (?, ?, ?)",
                CAMPAIGN_B, OUTSIDER, ADMIN);
        });
    }

    private void inReplicaTx(Runnable work) {
        tx.executeWithoutResult(status -> {
            jdbc.execute("SET LOCAL session_replication_role = replica");
            work.run();
            jdbc.execute("SET LOCAL session_replication_role = origin");
        });
    }

    private String key() {
        return UUID.randomUUID().toString();
    }

    private String bearer(UUID actor) throws Exception {
        return "Bearer " + Hm1IntegrationTest.token(actor);
    }

    private UUID insertShift(UUID campaignId, LocalDate day, String startHm, String endHm, int capacity) {
        UUID shiftId = UUID.randomUUID();
        LocalDate openDay = LocalDate.now(VN).minusDays(5);
        jdbc.update("""
            INSERT INTO shifts (id, campaign_id, name, location, start_time, end_time,
                                registration_open_at, registration_close_at, transfer_cancel_deadline,
                                capacity, status)
            VALUES (?, ?, ?, 'Bến Tre', ?::timestamptz, ?::timestamptz, ?::timestamptz, ?::timestamptz, ?::timestamptz, ?, 'SCHEDULED')
            """,
            shiftId, campaignId, "Ca " + startHm + "-" + endHm,
            day + "T" + startHm + ":00+07:00",
            day + "T" + endHm + ":00+07:00",
            openDay + "T00:00:00+07:00",
            day + "T06:00:00+07:00",
            day + "T06:00:00+07:00",
            capacity);
        return shiftId;
    }

    private MvcResult register(UUID actor, UUID campaignId, UUID shiftId, String idemKey) throws Exception {
        return mvc.perform(post("/api/v1/registrations")
                .header("Authorization", bearer(actor))
                .header("Idempotency-Key", idemKey)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"campaignId\":\"" + campaignId + "\",\"shiftId\":\"" + shiftId + "\"}"))
            .andReturn();
    }

    private long count(String sql, Object... args) {
        Long value = jdbc.queryForObject(sql, Long.class, args);
        return value == null ? 0L : value;
    }

    @Test
    @DisplayName("T02: Một TNV gửi đồng thời hai đăng ký vào hai ca trùng giờ -> tối đa 1 thành công, 0 lỗi 500")
    void t02_sameVolunteerConcurrentOverlappingRegistrationsAllowAtMostOne() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(3);
        UUID shiftOne = insertShift(CAMPAIGN_A, day, "08:00", "11:00", 5);
        UUID shiftTwo = insertShift(CAMPAIGN_A, day, "09:30", "12:30", 5);

        try (var pool = Executors.newFixedThreadPool(2)) {
            CountDownLatch gate = new CountDownLatch(1);
            List<Future<MvcResult>> futures = List.of(
                pool.submit(() -> {
                    gate.await();
                    return register(USER, CAMPAIGN_A, shiftOne, key());
                }),
                pool.submit(() -> {
                    gate.await();
                    return register(USER, CAMPAIGN_A, shiftTwo, key());
                })
            );
            gate.countDown();

            int confirmed = 0;
            int conflictRejected = 0;
            for (var future : futures) {
                MvcResult res = future.get(20, TimeUnit.SECONDS);
                assertEquals(200, res.getResponse().getStatus());
                JsonNode body = json.readTree(res.getResponse().getContentAsString());
                if ("confirmed".equals(body.path("status").asText())) {
                    confirmed++;
                } else if ("rejected".equals(body.path("status").asText()) && "CONFLICT".equals(body.path("code").asText())) {
                    conflictRejected++;
                }
            }
            assertEquals(1, confirmed);
            assertEquals(1, conflictRejected);
        }
        assertEquals(1L, count("SELECT count(*) FROM registrations WHERE user_id = ? AND status = 'CONFIRMED'", USER));
        assertEquals(1L, count("SELECT count(*) FROM attendances WHERE user_id = ?", USER));
    }

    @Test
    @DisplayName("T03: Gửi lặp đồng thời cùng Idempotency-Key -> đúng 1 đăng ký & cùng kết quả; đổi payload trả 409 KEY_REUSED")
    void t03_concurrentIdempotentReplayAndKeyReuseOnRegistration() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(4);
        UUID shiftOne = insertShift(CAMPAIGN_A, day, "08:00", "10:00", 5);
        UUID shiftOther = insertShift(CAMPAIGN_A, day, "13:00", "15:00", 5);
        String sharedKey = key();

        List<String> regIds = new ArrayList<>();
        try (var pool = Executors.newFixedThreadPool(2)) {
            CountDownLatch gate = new CountDownLatch(1);
            List<Future<MvcResult>> futures = List.of(
                pool.submit(() -> {
                    gate.await();
                    return register(USER, CAMPAIGN_A, shiftOne, sharedKey);
                }),
                pool.submit(() -> {
                    gate.await();
                    return register(USER, CAMPAIGN_A, shiftOne, sharedKey);
                })
            );
            gate.countDown();

            for (var future : futures) {
                MvcResult res = future.get(20, TimeUnit.SECONDS);
                assertEquals(200, res.getResponse().getStatus());
                JsonNode body = json.readTree(res.getResponse().getContentAsString());
                assertEquals("confirmed", body.path("status").asText());
                regIds.add(body.at("/snapshot/registration/id").asText());
            }
        }

        assertEquals(regIds.get(0), regIds.get(1));
        assertEquals(1L, count("SELECT count(*) FROM registrations WHERE user_id = ? AND shift_id = ? AND status = 'CONFIRMED'", USER, shiftOne));
        assertEquals(1L, count("SELECT count(*) FROM request_records WHERE actor_id = ? AND request_key = ?", USER, sharedKey));

        MvcResult reused = register(USER, CAMPAIGN_A, shiftOther, sharedKey);
        assertEquals(409, reused.getResponse().getStatus());
        assertEquals("KEY_REUSED", json.readTree(reused.getResponse().getContentAsString()).get("error").asText());
    }

    @Test
    @DisplayName("T04: Hai ca nối tiếp chạm biên giờ (endA == startB) -> cùng TNV đăng ký thành công cả hai")
    void t04_backToBackAdjacentShiftsAreBothAccepted() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(5);
        UUID morning = insertShift(CAMPAIGN_A, day, "07:00", "11:00", 5);
        UUID afternoon = insertShift(CAMPAIGN_A, day, "11:00", "15:00", 5);

        MvcResult first = register(USER, CAMPAIGN_A, morning, key());
        MvcResult second = register(USER, CAMPAIGN_A, afternoon, key());
        assertEquals(200, first.getResponse().getStatus());
        assertEquals(200, second.getResponse().getStatus());
        assertEquals("confirmed", json.readTree(first.getResponse().getContentAsString()).path("status").asText());
        assertEquals("confirmed", json.readTree(second.getResponse().getContentAsString()).path("status").asText());
        assertEquals(2L, count("SELECT count(*) FROM registrations WHERE user_id = ? AND status = 'CONFIRMED'", USER));
    }

    @Test
    @DisplayName("T08: Giảm sức chứa và hủy ca cạnh tranh với đăng ký mới -> không vượt chỗ, ca hủy còn 0 CONFIRMED")
    void t08_concurrentCapacityReductionAndShiftCancelPreserveInvariants() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(6);
        UUID capShift = insertShift(CAMPAIGN_A, day, "08:00", "10:00", 2);
        MvcResult initialReg = register(USER, CAMPAIGN_A, capShift, key());
        assertEquals("confirmed", json.readTree(initialReg.getResponse().getContentAsString()).path("status").asText());

        String updatePayload = json.writeValueAsString(Map.of(
            "version", 0,
            "draft", Map.of(
                "name", "Ca giam suc chua",
                "location", "Bến Tre",
                "startTime", day + "T08:00:00+07:00",
                "endTime", day + "T10:00:00+07:00",
                "registrationOpenAt", LocalDate.now(VN).minusDays(5) + "T00:00:00+07:00",
                "registrationCloseAt", day + "T06:00:00+07:00",
                "transferCancelDeadline", day + "T06:00:00+07:00",
                "capacity", 1
            )
        ));

        try (var pool = Executors.newFixedThreadPool(2)) {
            CountDownLatch gate = new CountDownLatch(1);
            Future<MvcResult> shrink = pool.submit(() -> {
                gate.await();
                return mvc.perform(put("/api/v1/coordinator/campaigns/" + CAMPAIGN_A + "/shifts/" + capShift)
                        .header("Authorization", bearer(COORD))
                        .header("Idempotency-Key", key())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                    .andReturn();
            });
            Future<MvcResult> joinSecond = pool.submit(() -> {
                gate.await();
                return register(SECOND_VOL, CAMPAIGN_A, capShift, key());
            });
            gate.countDown();

            MvcResult shrinkRes = shrink.get(20, TimeUnit.SECONDS);
            MvcResult joinRes = joinSecond.get(20, TimeUnit.SECONDS);
            int shrinkStatus = shrinkRes.getResponse().getStatus();
            JsonNode shrinkBody = json.readTree(shrinkRes.getResponse().getContentAsString(StandardCharsets.UTF_8));
            assertTrue(
                (shrinkStatus == 200 && "CONFIRMED".equals(shrinkBody.path("status").asText()))
                    || (shrinkStatus == 400
                        && "VALIDATION".equals(shrinkBody.path("error").asText())
                        && shrinkBody.path("message").asText().contains("Sức chứa")),
                "Kết quả giảm sức chứa bất thường: HTTP " + shrinkStatus + " - " + shrinkBody
            );

            assertEquals(200, joinRes.getResponse().getStatus());
            JsonNode joinBody = json.readTree(joinRes.getResponse().getContentAsString(StandardCharsets.UTF_8));
            String joinOutcome = joinBody.path("status").asText();
            assertTrue(
                "confirmed".equals(joinOutcome)
                    || ("rejected".equals(joinOutcome) && "FULL".equals(joinBody.path("code").asText())),
                "Kết quả đăng ký bất thường: " + joinBody
            );

            int currentCapacity = jdbc.queryForObject("SELECT capacity FROM shifts WHERE id = ?", Integer.class, capShift);
            long confirmedCount = count("SELECT count(*) FROM registrations WHERE shift_id = ? AND status = 'CONFIRMED'", capShift);
            assertTrue(confirmedCount <= currentCapacity, "Số đăng ký CONFIRMED (" + confirmedCount + ") vượt quá sức chứa (" + currentCapacity + ")");
            if (shrinkStatus == 200) {
                assertEquals(1, currentCapacity);
                assertEquals("rejected", joinOutcome);
                assertEquals("FULL", joinBody.path("code").asText());
            } else {
                assertEquals(2, currentCapacity);
                assertEquals("confirmed", joinOutcome);
            }
        }

        UUID cancelShift = insertShift(CAMPAIGN_A, day, "13:00", "15:00", 5);
        try (var pool = Executors.newFixedThreadPool(2)) {
            CountDownLatch gate = new CountDownLatch(1);
            Future<MvcResult> cancelFuture = pool.submit(() -> {
                gate.await();
                return mvc.perform(post("/api/v1/coordinator/shifts/" + cancelShift + "/cancel")
                        .header("Authorization", bearer(COORD))
                        .header("Idempotency-Key", key())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Thay đổi lịch địa phương\"}"))
                    .andReturn();
            });
            Future<MvcResult> registerFuture = pool.submit(() -> {
                gate.await();
                return register(SECOND_VOL, CAMPAIGN_A, cancelShift, key());
            });
            gate.countDown();

            MvcResult cancelRes = cancelFuture.get(20, TimeUnit.SECONDS);
            MvcResult regRes = registerFuture.get(20, TimeUnit.SECONDS);
            assertEquals(200, cancelRes.getResponse().getStatus());
            assertEquals(200, regRes.getResponse().getStatus());
            String regOutcome = json.readTree(regRes.getResponse().getContentAsString(StandardCharsets.UTF_8)).path("status").asText();
            assertTrue("confirmed".equals(regOutcome) || "rejected".equals(regOutcome), "Kết quả đăng ký bất thường: " + regOutcome);
            assertEquals("CANCELLED", jdbc.queryForObject("SELECT status FROM shifts WHERE id = ?", String.class, cancelShift));
            assertEquals(0L, count("SELECT count(*) FROM registrations WHERE shift_id = ? AND status = 'CONFIRMED'", cancelShift));
        }
    }

    @Test
    @DisplayName("T08b: Hai điều phối viên đồng thời sửa hoặc hủy hai ca khác nhau cùng chiến dịch -> tuần tự hóa, không deadlock 500")
    void t08b_concurrentUpdatesAndCancelOnTwoShiftsOfSameCampaignNeverDeadlock() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(7);
        UUID shiftA = insertShift(CAMPAIGN_A, day, "07:00", "09:00", 5);
        UUID shiftB = insertShift(CAMPAIGN_A, day, "10:00", "12:00", 5);
        UUID shiftC = insertShift(CAMPAIGN_A, day, "14:00", "16:00", 5);
        int initialCampaignVersion = jdbc.queryForObject(
            "SELECT version FROM campaigns WHERE id = ?", Integer.class, CAMPAIGN_A);

        try (var pool = Executors.newFixedThreadPool(2)) {
            for (int round = 0; round < 8; round++) {
                String bodyA = json.writeValueAsString(Map.of(
                    "version", round,
                    "draft", Map.of(
                        "name", "Ca A vong " + round,
                        "location", "Bến Tre",
                        "startTime", day + "T07:00:00+07:00",
                        "endTime", day + "T09:00:00+07:00",
                        "registrationOpenAt", LocalDate.now(VN).minusDays(5) + "T00:00:00+07:00",
                        "registrationCloseAt", day + "T06:00:00+07:00",
                        "transferCancelDeadline", day + "T06:00:00+07:00",
                        "capacity", 10 + round
                    )
                ));
                String bodyB = json.writeValueAsString(Map.of(
                    "version", round,
                    "draft", Map.of(
                        "name", "Ca B vong " + round,
                        "location", "Bến Tre",
                        "startTime", day + "T10:00:00+07:00",
                        "endTime", day + "T12:00:00+07:00",
                        "registrationOpenAt", LocalDate.now(VN).minusDays(5) + "T00:00:00+07:00",
                        "registrationCloseAt", day + "T06:00:00+07:00",
                        "transferCancelDeadline", day + "T06:00:00+07:00",
                        "capacity", 20 + round
                    )
                ));

                CountDownLatch gate = new CountDownLatch(1);
                Future<MvcResult> fA = pool.submit(() -> {
                    gate.await();
                    return mvc.perform(put("/api/v1/coordinator/campaigns/" + CAMPAIGN_A + "/shifts/" + shiftA)
                            .header("Authorization", bearer(ADMIN))
                            .header("Idempotency-Key", key())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(bodyA))
                        .andReturn();
                });
                Future<MvcResult> fB = pool.submit(() -> {
                    gate.await();
                    return mvc.perform(put("/api/v1/coordinator/campaigns/" + CAMPAIGN_A + "/shifts/" + shiftB)
                            .header("Authorization", bearer(COORD))
                            .header("Idempotency-Key", key())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(bodyB))
                        .andReturn();
                });
                gate.countDown();

                MvcResult resA = fA.get(20, TimeUnit.SECONDS);
                MvcResult resB = fB.get(20, TimeUnit.SECONDS);
                assertNotEquals(500, resA.getResponse().getStatus(), "Deadlock/500 ở shiftA vòng " + round + ": " + resA.getResponse().getContentAsString());
                assertNotEquals(500, resB.getResponse().getStatus(), "Deadlock/500 ở shiftB vòng " + round + ": " + resB.getResponse().getContentAsString());
                assertEquals(200, resA.getResponse().getStatus(), "shiftA status=" + resA.getResponse().getStatus() + " body=" + resA.getResponse().getContentAsString());
                assertEquals(200, resB.getResponse().getStatus(), "shiftB status=" + resB.getResponse().getStatus() + " body=" + resB.getResponse().getContentAsString());
            }

            String finalBodyA = json.writeValueAsString(Map.of(
                "version", 8,
                "draft", Map.of(
                    "name", "Ca A sau cung",
                    "location", "Bến Tre",
                    "startTime", day + "T07:00:00+07:00",
                    "endTime", day + "T09:00:00+07:00",
                    "registrationOpenAt", LocalDate.now(VN).minusDays(5) + "T00:00:00+07:00",
                    "registrationCloseAt", day + "T06:00:00+07:00",
                    "transferCancelDeadline", day + "T06:00:00+07:00",
                    "capacity", 30
                )
            ));
            CountDownLatch gate = new CountDownLatch(1);
            Future<MvcResult> updateA = pool.submit(() -> {
                gate.await();
                return mvc.perform(put("/api/v1/coordinator/campaigns/" + CAMPAIGN_A + "/shifts/" + shiftA)
                        .header("Authorization", bearer(ADMIN))
                        .header("Idempotency-Key", key())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(finalBodyA))
                    .andReturn();
            });
            Future<MvcResult> cancelC = pool.submit(() -> {
                gate.await();
                return mvc.perform(post("/api/v1/coordinator/shifts/" + shiftC + "/cancel")
                        .header("Authorization", bearer(COORD))
                        .header("Idempotency-Key", key())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Hủy ca song song cùng chiến dịch\"}"))
                    .andReturn();
            });
            gate.countDown();

            MvcResult resUpdate = updateA.get(20, TimeUnit.SECONDS);
            MvcResult resCancel = cancelC.get(20, TimeUnit.SECONDS);
            assertEquals(200, resUpdate.getResponse().getStatus(), "Lỗi cập nhật ca A song song hủy ca C: " + resUpdate.getResponse().getContentAsString());
            assertEquals(200, resCancel.getResponse().getStatus(), "Lỗi hủy ca C song song cập nhật ca A: " + resCancel.getResponse().getContentAsString());
        }

        assertEquals("CANCELLED", jdbc.queryForObject("SELECT status FROM shifts WHERE id = ?", String.class, shiftC));
        int finalCampaignVersion = jdbc.queryForObject("SELECT version FROM campaigns WHERE id = ?", Integer.class, CAMPAIGN_A);
        assertEquals(initialCampaignVersion + 18, finalCampaignVersion);
    }

    @Test
    @DisplayName("T10 (F04): Hạn đóng đăng ký trôi qua trong lúc chờ khóa DB -> bị từ chối theo giờ DB sau chờ khóa")
    void t10_f04RegistrationWindowCheckedUsingDbTimeAfterLockWait() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(7);
        UUID shiftId = insertShift(CAMPAIGN_A, day, "08:00", "10:00", 5);

        MvcResult result;
        try (var pool = Executors.newSingleThreadExecutor();
             Connection conn = jdbc.getDataSource().getConnection()) {
            conn.setAutoCommit(false);
            try {
                int pid;
                try (var ps = conn.prepareStatement("SELECT pg_backend_pid() FROM shifts WHERE id = ? FOR UPDATE")) {
                    ps.setObject(1, shiftId);
                    try (var rs = ps.executeQuery()) {
                        assertTrue(rs.next());
                        pid = rs.getInt(1);
                    }
                }
                Future<MvcResult> waiting = pool.submit((Callable<MvcResult>) () -> register(USER, CAMPAIGN_A, shiftId, key()));
                long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(15);
                while (count("SELECT count(*) FROM pg_stat_activity WHERE ? = ANY(pg_blocking_pids(pid))", pid) == 0) {
                    assertTrue(System.nanoTime() < deadline, "Request đăng ký chưa chạm tới khóa shifts FOR UPDATE");
                    Thread.sleep(20);
                }
                try (var update = conn.prepareStatement("UPDATE shifts SET registration_close_at = clock_timestamp() WHERE id = ?")) {
                    update.setObject(1, shiftId);
                    update.executeUpdate();
                }
                conn.commit();
                result = waiting.get(20, TimeUnit.SECONDS);
            } finally {
                conn.rollback();
            }
        }

        assertEquals(200, result.getResponse().getStatus());
        JsonNode body = json.readTree(result.getResponse().getContentAsString());
        assertEquals("rejected", body.path("status").asText());
        assertEquals("CLOSED", body.path("code").asText());
        assertEquals(0L, count("SELECT count(*) FROM registrations WHERE shift_id = ? AND status = 'CONFIRMED'", shiftId));
    }

    @Test
    @DisplayName("T11 (F04): Tình nguyện viên khác không đọc được biên nhận /registrations/operations/{key} dù giả mạo X-User-Id")
    void t11_f04OperationReceiptCannotBeReadByAnotherVolunteer() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(8);
        UUID shiftId = insertShift(CAMPAIGN_A, day, "08:00", "10:00", 5);
        String keyA = key();

        MvcResult created = register(USER, CAMPAIGN_A, shiftId, keyA);
        assertEquals("confirmed", json.readTree(created.getResponse().getContentAsString()).path("status").asText());

        mvc.perform(get("/api/v1/registrations/operations/" + keyA)
                .header("Authorization", bearer(SECOND_VOL))
                .header("X-User-Id", USER.toString()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("unknown"));

        mvc.perform(get("/api/v1/registrations/operations/" + keyA)
                .header("Authorization", bearer(USER)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("confirmed"));
    }

    @Test
    @DisplayName("T13 (F02): Tình nguyện viên bị chặn 403 khi tạo chiến dịch/ca trên DB thật")
    void t13_f02UnauthorizedRolesCannotCreateCampaignsOrShifts() throws Exception {
        LocalDate day = LocalDate.now(VN).plusDays(2);
        String body = json.writeValueAsString(Map.of(
            "draft", Map.of(
                "code", "ILLEGAL-01",
                "title", "Chiến dịch trái vai",
                "description", "Không hợp lệ",
                "location", "Bến Tre",
                "startDate", day.toString(),
                "endDate", day.plusDays(5).toString()
            )
        ));

        mvc.perform(post("/api/v1/coordinator/campaigns")
                .header("Authorization", bearer(USER))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isForbidden());

        assertEquals(0L, count("SELECT count(*) FROM campaigns WHERE code = 'ILLEGAL-01'"));
        assertEquals(0L, count("SELECT count(*) FROM audit_logs"));
    }

    @Test
    @DisplayName("T18: Thu hồi phân công ĐPV làm JWT cũ mất quyền ngay ở HM7/HM9/HM10; public không trả PII")
    void t18_revokedCoordinatorWithValidJwtLosesAccessImmediatelyAndPublicHidesPii() throws Exception {
        LocalDate day = LocalDate.now(VN).minusDays(2);
        UUID shiftId = UUID.randomUUID();
        inReplicaTx(() -> {
            jdbc.update("""
                INSERT INTO shifts (id, campaign_id, name, location, start_time, end_time,
                                    registration_open_at, registration_close_at, transfer_cancel_deadline,
                                    capacity, status, attendance_closed_at)
                VALUES (?, ?, 'Ca đã chốt T18', 'Bến Tre',
                        ?::timestamptz, ?::timestamptz, ?::timestamptz, ?::timestamptz, ?::timestamptz,
                        10, 'COMPLETED', clock_timestamp())
                """, shiftId, CAMPAIGN_A,
                day + "T07:00:00+07:00", day + "T11:00:00+07:00",
                day.minusDays(5) + "T00:00:00+07:00", day + "T06:00:00+07:00", day + "T06:00:00+07:00");
            UUID regId = UUID.randomUUID();
            jdbc.update("INSERT INTO registrations (id, shift_id, campaign_id, user_id, status) VALUES (?, ?, ?, ?, 'CONFIRMED')",
                regId, shiftId, CAMPAIGN_A, USER);
            jdbc.update("INSERT INTO attendances (registration_id, shift_id, user_id, status) VALUES (?, ?, ?, 'PRESENT')",
                regId, shiftId, USER);
        });

        String coordTokenBeforeRevoke = Hm1IntegrationTest.token(COORD);

        // Trước khi thu hồi: COORD tạo DRAFT + publish snapshot và đọc HM7/HM9/HM10 thành công.
        String draftJson = mvc.perform(post("/api/v1/campaigns/" + CAMPAIGN_A + "/report-snapshots")
                .header("Authorization", "Bearer " + coordTokenBeforeRevoke)
                .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        String snapId = json.readTree(draftJson).get("id").asText();
        mvc.perform(post("/api/v1/report-snapshots/" + snapId + "/publish")
                .header("Authorization", "Bearer " + coordTokenBeforeRevoke)
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"expectedVersion\":0}"))
            .andExpect(status().isOk());

        // Thu hồi phân công của COORD trên CAMPAIGN_A.
        String snapshotRev = json.readTree(
            mvc.perform(get("/api/v1/coordinator/permissions/snapshot").header("Authorization", bearer(ADMIN)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()
        ).get("revision").asText();
        UUID assignmentId = jdbc.queryForObject(
            "SELECT id FROM coordinator_assignments WHERE campaign_id = ? AND coordinator_id = ?",
            UUID.class, CAMPAIGN_A, COORD);
        mvc.perform(post("/api/v1/coordinator/assignments/" + assignmentId + "/revoke")
                .header("Authorization", bearer(ADMIN))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"expectedRevision\":\"" + snapshotRev + "\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("confirmed"));

        // Đúng JWT cũ của COORD lập tức bị chặn 403 trên HM7, HM9 và HM10.
        mvc.perform(get("/api/v1/coordinator/campaigns/" + CAMPAIGN_A + "/registrations")
                .header("Authorization", "Bearer " + coordTokenBeforeRevoke))
            .andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/shifts/" + shiftId + "/attendance")
                .header("Authorization", "Bearer " + coordTokenBeforeRevoke))
            .andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/campaigns/" + CAMPAIGN_A + "/report")
                .header("Authorization", "Bearer " + coordTokenBeforeRevoke))
            .andExpect(status().isForbidden());

        // Public reports không cần token và không lộ dữ liệu cá nhân.
        String pubJson = mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN_A + "/reports"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(snapId))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(100.0))
            .andReturn().getResponse().getContentAsString();
        assertFalse(pubJson.contains("user@example.com"));
        assertFalse(pubJson.contains("registrations"));
        assertFalse(pubJson.contains("withdrawalReason"));
    }

    @Test
    @DisplayName("S1: Luồng xuyên suốt F01 -> F02 -> F03 -> F04 -> F05 -> F06 -> F07 trên PostgreSQL thật")
    void s1_fullLifecycleEndToEndAcrossF01ToF07() throws Exception {
        LocalDate start = LocalDate.now(VN).minusDays(1);
        LocalDate end = LocalDate.now(VN).plusDays(15);
        LocalDate shiftDay = LocalDate.now(VN).plusDays(3);

        // F02: Điều phối viên tạo chiến dịch, hoạt động, 2 ca và công bố.
        String campRes = mvc.perform(post("/api/v1/coordinator/campaigns")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("draft", Map.of(
                    "code", "S1-FLOW",
                    "title", "Chiến dịch S1 toàn trình",
                    "description", "Kiểm thử tích hợp F01-F07",
                    "location", "Bến Tre",
                    "startDate", start.toString(),
                    "endDate", end.toString()
                )))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("confirmed"))
            .andReturn().getResponse().getContentAsString();
        UUID campId = UUID.fromString(json.readTree(campRes).at("/snapshot/id").asText());

        String actRes = mvc.perform(post("/api/v1/coordinator/campaigns/" + campId + "/activities")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("draft", Map.of("name", "Hoạt động S1", "description", "Mô tả")))))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        UUID actId = UUID.fromString(json.readTree(actRes).at("/snapshot/id").asText());

        UUID shift1 = createShiftViaApi(campId, actId, "Ca S1-1", shiftDay, "08:00", "10:00", 2);
        UUID shift2 = createShiftViaApi(campId, actId, "Ca S1-2", shiftDay, "13:00", "15:00", 2);

        mvc.perform(post("/api/v1/coordinator/campaigns/" + campId + "/publish")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // F03: Khách tra cứu chi tiết công khai thấy 2 ca đang mở.
        mvc.perform(get("/api/v1/public/campaigns/" + campId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.campaign.status").value("OPEN"))
            .andExpect(jsonPath("$.shifts.length()").value(2));

        // F04: Hai TNV đăng ký vào shift1; điều phối xem danh sách đăng ký.
        String reg1Json = register(USER, campId, shift1, key()).getResponse().getContentAsString();
        String reg2Json = register(SECOND_VOL, campId, shift1, key()).getResponse().getContentAsString();
        assertEquals("confirmed", json.readTree(reg1Json).path("status").asText());
        assertEquals("confirmed", json.readTree(reg2Json).path("status").asText());
        UUID reg2Id = UUID.fromString(json.readTree(reg2Json).at("/snapshot/registration/id").asText());

        mvc.perform(get("/api/v1/coordinator/campaigns/" + campId + "/registrations")
                .param("shiftId", shift1.toString())
                .header("Authorization", bearer(COORD)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items.length()").value(2));

        // F05: TNV thứ 2 đổi từ shift1 sang shift2.
        mvc.perform(post("/api/v1/registrations/" + reg2Id + "/transfer")
                .header("Authorization", bearer(SECOND_VOL))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"targetShiftId\":\"" + shift2 + "\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("TRANSFERRED"))
            .andExpect(jsonPath("$.targetShiftId").value(shift2.toString()));

        // F06: Sau khi shift1 kết thúc, điểm danh ABSENT -> close -> reopen -> sửa PRESENT -> re-close.
        inReplicaTx(() -> jdbc.update("""
            UPDATE shifts
            SET start_time = clock_timestamp() - interval '4 hours',
                end_time = clock_timestamp() - interval '1 hour',
                registration_open_at = clock_timestamp() - interval '5 days',
                registration_close_at = clock_timestamp() - interval '5 hours',
                transfer_cancel_deadline = clock_timestamp() - interval '5 hours'
            WHERE id = ?
            """, shift1));

        String sheet1 = mvc.perform(get("/api/v1/shifts/" + shift1 + "/attendance")
                .header("Authorization", bearer(COORD)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items.length()").value(1))
            .andReturn().getResponse().getContentAsString();
        String reg1Id = json.readTree(sheet1).at("/items/0/registrationId").asText();

        mvc.perform(put("/api/v1/registrations/" + reg1Id + "/attendance")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"ABSENT\",\"expectedVersion\":0}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.version").value(1));

        mvc.perform(post("/api/v1/shifts/" + shift1 + "/attendance/close")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("COMPLETED"));

        mvc.perform(post("/api/v1/shifts/" + shift1 + "/attendance/reopen")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"reason\":\"Điều chỉnh theo ảnh điểm danh\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("COMPLETED"));

        mvc.perform(put("/api/v1/registrations/" + reg1Id + "/attendance")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"PRESENT\",\"expectedVersion\":1,\"reason\":\"TNV đã có mặt\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.version").value(2));

        mvc.perform(post("/api/v1/shifts/" + shift1 + "/attendance/close")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("COMPLETED"));

        // F07: Tổng hợp, tạo nháp, công bố và kiểm báo cáo công khai.
        mvc.perform(get("/api/v1/campaigns/" + campId + "/report")
                .header("Authorization", bearer(COORD)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.metrics.uniqueVolunteers").value(2))
            .andExpect(jsonPath("$.metrics.validRegistrations").value(2))
            .andExpect(jsonPath("$.metrics.presentCount").value(1))
            .andExpect(jsonPath("$.metrics.participationRate.percent").value(100.0));

        String snapRes = mvc.perform(post("/api/v1/campaigns/" + campId + "/report-snapshots")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        String snapId = json.readTree(snapRes).get("id").asText();

        mvc.perform(post("/api/v1/report-snapshots/" + snapId + "/publish")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"expectedVersion\":0}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("PUBLISHED"));

        mvc.perform(get("/api/v1/public/campaigns/" + campId + "/reports"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(snapId))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(100.0));
    }

    private UUID createShiftViaApi(UUID campaignId, UUID activityId, String name, LocalDate day,
                                   String startHm, String endHm, int capacity) throws Exception {
        String body = json.writeValueAsString(Map.of("draft", Map.of(
            "name", name,
            "location", "Bến Tre",
            "startTime", day + "T" + startHm + ":00+07:00",
            "endTime", day + "T" + endHm + ":00+07:00",
            "registrationOpenAt", LocalDate.now(VN).minusDays(5) + "T00:00:00+07:00",
            "registrationCloseAt", day + "T06:00:00+07:00",
            "transferCancelDeadline", day + "T06:00:00+07:00",
            "capacity", capacity
        )));
        String res = mvc.perform(post("/api/v1/coordinator/campaigns/" + campaignId + "/activities/" + activityId + "/shifts")
                .header("Authorization", bearer(COORD))
                .header("Idempotency-Key", key())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        return UUID.fromString(json.readTree(res).at("/data/id").asText());
    }
}
