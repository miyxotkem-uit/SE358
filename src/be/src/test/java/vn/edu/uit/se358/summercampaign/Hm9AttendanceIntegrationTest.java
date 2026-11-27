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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** HM9 (#10) · T12, T16: phân quyền chiến dịch, khóa lạc quan, mở lại có lý do, audit_logs & request_records. */
@SpringBootTest
@AutoConfigureMockMvc
class Hm9AttendanceIntegrationTest {
    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID COORD = Hm2IntegrationTest.COORD;
    static final UUID OUTSIDER = UUID.fromString("a2000000-0000-0000-0000-0000000000c1");
    static final UUID VOL1 = UUID.fromString("a2000000-0000-0000-0000-0000000000d1");
    static final UUID VOL2 = UUID.fromString("a2000000-0000-0000-0000-0000000000d2");
    static final UUID CAMPAIGN_A = UUID.fromString("c2000000-0000-0000-0000-000000000001");
    static final UUID CAMPAIGN_B = UUID.fromString("c2000000-0000-0000-0000-000000000002");

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;
    @Autowired ObjectMapper json;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) throws Exception {
        Hm1IntegrationTest.properties(registry);
    }

    @AfterAll
    static void close() throws Exception {
        Hm1IntegrationTest.stop();
    }

    @BeforeEach
    void resetDatabase() {
        inReplicaTx(() -> {
            jdbc.execute("TRUNCATE audit_logs, request_records, report_snapshots, attendances, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");
            jdbc.update("UPDATE profiles SET role='PRIMARY_COORDINATOR', status='ACTIVE' WHERE id=?", ADMIN);
            jdbc.update("UPDATE profiles SET role='VOLUNTEER', status='ACTIVE' WHERE id=?", USER);
            jdbc.update("""
                INSERT INTO profiles (id, email, full_name, role, status)
                VALUES (?, 'coordinator@example.com', 'Điều phối viên A', 'COORDINATOR', 'ACTIVE'),
                       (?, 'outsider@example.com', 'Điều phối viên B', 'COORDINATOR', 'ACTIVE'),
                       (?, 'tnv1@example.com', 'Tình nguyện viên 1', 'VOLUNTEER', 'ACTIVE'),
                       (?, 'tnv2@example.com', 'Tình nguyện viên 2', 'VOLUNTEER', 'ACTIVE')
                ON CONFLICT (id) DO UPDATE SET role=excluded.role, status='ACTIVE'
                """, COORD, OUTSIDER, VOL1, VOL2);
            jdbc.update("""
                INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by)
                VALUES (?, 'CD-A', 'Chien dich A', 'Cu Chi', CURRENT_DATE - 30, CURRENT_DATE + 30, 'PUBLISHED', ?),
                       (?, 'CD-B', 'Chien dich B', 'Can Gio', CURRENT_DATE - 30, CURRENT_DATE + 30, 'PUBLISHED', ?)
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
            try {
                work.run();
            } finally {
                jdbc.execute("SET LOCAL session_replication_role = origin");
            }
        });
    }

    private UUID createShift(UUID campaignId, String name, int startOffsetHours, int endOffsetHours, String shiftStatus) {
        UUID shiftId = UUID.randomUUID();
        inReplicaTx(() -> jdbc.update("""
            INSERT INTO shifts (id, campaign_id, name, location, start_time, end_time,
                                registration_open_at, registration_close_at, transfer_cancel_deadline,
                                capacity, status)
            VALUES (?, ?, ?, 'Cu Chi',
                    clock_timestamp() + make_interval(hours => ?),
                    clock_timestamp() + make_interval(hours => ?),
                    clock_timestamp() - interval '10 days',
                    clock_timestamp() + make_interval(hours => ?) - interval '1 hour',
                    clock_timestamp() + make_interval(hours => ?) - interval '1 hour',
                    20, ?)
            """, shiftId, campaignId, name, startOffsetHours, endOffsetHours, startOffsetHours, startOffsetHours, shiftStatus));
        return shiftId;
    }

    private UUID createRegistration(UUID shiftId, UUID campaignId, UUID userId, String regStatus, boolean createAttendanceRow) {
        UUID regId = UUID.randomUUID();
        inReplicaTx(() -> {
            jdbc.update("""
                INSERT INTO registrations (id, shift_id, campaign_id, user_id, status)
                VALUES (?, ?, ?, ?, ?)
                """, regId, shiftId, campaignId, userId, regStatus);
            if (createAttendanceRow) {
                jdbc.update("""
                    INSERT INTO attendances (registration_id, shift_id, user_id, status)
                    VALUES (?, ?, ?, 'UNMARKED')
                    """, regId, shiftId, userId);
            }
        });
        return regId;
    }

    private String token(UUID actor) throws Exception {
        return Hm1IntegrationTest.token(actor);
    }

    private String key() {
        return UUID.randomUUID().toString();
    }

    private MvcResult putMark(UUID actor, UUID registrationId, String idemKey, String body) throws Exception {
        MockHttpServletRequestBuilder req = put("/api/v1/registrations/" + registrationId + "/attendance")
            .header("Authorization", "Bearer " + token(actor))
            .contentType(MediaType.APPLICATION_JSON)
            .content(body);
        if (idemKey != null) {
            req.header("Idempotency-Key", idemKey);
        }
        return mvc.perform(req).andReturn();
    }

    private MvcResult postClose(UUID actor, UUID shiftId, String idemKey) throws Exception {
        MockHttpServletRequestBuilder req = post("/api/v1/shifts/" + shiftId + "/attendance/close")
            .header("Authorization", "Bearer " + token(actor));
        if (idemKey != null) {
            req.header("Idempotency-Key", idemKey);
        }
        return mvc.perform(req).andReturn();
    }

    private MvcResult postReopen(UUID actor, UUID shiftId, String idemKey, String body) throws Exception {
        MockHttpServletRequestBuilder req = post("/api/v1/shifts/" + shiftId + "/attendance/reopen")
            .header("Authorization", "Bearer " + token(actor))
            .contentType(MediaType.APPLICATION_JSON)
            .content(body);
        if (idemKey != null) {
            req.header("Idempotency-Key", idemKey);
        }
        return mvc.perform(req).andReturn();
    }

    @Test
    @DisplayName("Phan quyen theo chien dich: chan tinh nguyen vien va dieu phoi khong duoc phan cong")
    void campaignAuthorizationBlocksVolunteerAndUnassignedCoordinator() throws Exception {
        UUID shiftA = createShift(CAMPAIGN_A, "Ca sang A", -4, -1, "SCHEDULED");
        UUID shiftB = createShift(CAMPAIGN_B, "Ca sang B", -4, -1, "SCHEDULED");
        UUID regA = createRegistration(shiftA, CAMPAIGN_A, USER, "CONFIRMED", true);
        UUID regB = createRegistration(shiftB, CAMPAIGN_B, VOL1, "CONFIRMED", true);

        // Tinh nguyen vien bi chan 403 ngay ca voi UUID khong ton tai (chong do ID).
        for (UUID targetShift : List.of(shiftA, UUID.randomUUID())) {
            mvc.perform(get("/api/v1/shifts/" + targetShift + "/attendance").header("Authorization", "Bearer " + token(USER)))
                .andExpect(status().isForbidden());
        }
        assertEquals(403, putMark(USER, regA, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());
        assertEquals(403, postClose(USER, shiftA, key()).getResponse().getStatus());
        assertEquals(403, postReopen(USER, shiftA, key(), "{\"reason\":\"Xin mo lai\"}").getResponse().getStatus());

        // Dieu phoi khong phu trach chien dich khong duoc xem hay ghi.
        mvc.perform(get("/api/v1/shifts/" + shiftA + "/attendance").header("Authorization", "Bearer " + token(OUTSIDER)))
            .andExpect(status().isForbidden());
        assertEquals(403, putMark(OUTSIDER, regA, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());
        assertEquals(403, postClose(OUTSIDER, shiftA, key()).getResponse().getStatus());
        mvc.perform(get("/api/v1/shifts/" + shiftB + "/attendance").header("Authorization", "Bearer " + token(COORD)))
            .andExpect(status().isForbidden());
        assertEquals(403, putMark(COORD, regB, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());

        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM audit_logs", Integer.class));
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM request_records", Integer.class));

        // Dieu phoi duoc phan cong (COORD) xem duoc ca A; PRIMARY_COORDINATOR xem va diem danh duoc ca B.
        mvc.perform(get("/api/v1/shifts/" + shiftA + "/attendance").header("Authorization", "Bearer " + token(COORD)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.shift.id").value(shiftA.toString()))
            .andExpect(jsonPath("$.items[0].registrationId").value(regA.toString()));
        assertEquals(200, putMark(ADMIN, regB, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());
    }

    @Test
    @DisplayName("Chan diem danh truoc gio bat dau, tren ca huy, va chan close truoc gio ket thuc")
    void rejectsBeforeStartTimeCancelledShiftAndEarlyClose() throws Exception {
        UUID futureShift = createShift(CAMPAIGN_A, "Ca tuong lai", 2, 5, "SCHEDULED");
        UUID futureReg = createRegistration(futureShift, CAMPAIGN_A, USER, "CONFIRMED", true);

        UUID cancelledShift = createShift(CAMPAIGN_A, "Ca da huy", -4, -1, "CANCELLED");
        UUID cancelledReg = createRegistration(cancelledShift, CAMPAIGN_A, VOL1, "CONFIRMED", true);

        UUID activeShift = createShift(CAMPAIGN_A, "Ca dang dien ra", -1, 2, "SCHEDULED");
        UUID activeReg = createRegistration(activeShift, CAMPAIGN_A, VOL2, "CONFIRMED", true);

        // Truoc start_time: chan ca mark lan close.
        var markFuture = putMark(COORD, futureReg, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}");
        assertEquals(409, markFuture.getResponse().getStatus());
        assertEquals("ATTENDANCE_NOT_OPEN", json.readTree(markFuture.getResponse().getContentAsString()).get("error").asText());

        var closeFuture = postClose(COORD, futureShift, key());
        assertEquals(409, closeFuture.getResponse().getStatus());
        assertEquals("SHIFT_NOT_ENDED", json.readTree(closeFuture.getResponse().getContentAsString()).get("error").asText());

        // Ca CANCELLED: chan ca mark, close va reopen.
        var markCancelled = putMark(COORD, cancelledReg, key(), "{\"status\":\"ABSENT\",\"expectedVersion\":0}");
        assertEquals(409, markCancelled.getResponse().getStatus());
        assertEquals("ATTENDANCE_NOT_OPEN", json.readTree(markCancelled.getResponse().getContentAsString()).get("error").asText());

        var closeCancelled = postClose(COORD, cancelledShift, key());
        assertEquals(409, closeCancelled.getResponse().getStatus());
        assertEquals("ATTENDANCE_NOT_OPEN", json.readTree(closeCancelled.getResponse().getContentAsString()).get("error").asText());

        var reopenCancelled = postReopen(COORD, cancelledShift, key(), "{\"reason\":\"Thu\"}");
        assertEquals(409, reopenCancelled.getResponse().getStatus());
        assertEquals("ATTENDANCE_NOT_OPEN", json.readTree(reopenCancelled.getResponse().getContentAsString()).get("error").asText());

        // Ca dang dien ra: cho phep mark nhung chan close vi chua toi end_time.
        assertEquals(200, putMark(COORD, activeReg, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());
        var closeEarly = postClose(COORD, activeShift, key());
        assertEquals(409, closeEarly.getResponse().getStatus());
        assertEquals("SHIFT_NOT_ENDED", json.readTree(closeEarly.getResponse().getContentAsString()).get("error").asText());
    }

    @Test
    @DisplayName("Khoa lac quan WHERE version = :expectedVersion, bat buoc reason khi sua, dong thoi & idempotency")
    void requiresReasonOnEditEnforcesOptimisticVersionConcurrencyAndIdempotency() throws Exception {
        UUID shift = createShift(CAMPAIGN_A, "Ca kiem tra version", -5, -1, "SCHEDULED");
        UUID confirmedReg = createRegistration(shift, CAMPAIGN_A, USER, "CONFIRMED", true);
        UUID cancelledReg = createRegistration(shift, CAMPAIGN_A, VOL1, "CANCELLED", false);

        // Dang ky da huy khong duoc diem danh.
        var invalidReg = putMark(COORD, cancelledReg, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":null}");
        assertEquals(409, invalidReg.getResponse().getStatus());
        assertEquals("INVALID_REGISTRATION", json.readTree(invalidReg.getResponse().getContentAsString()).get("error").asText());

        // Thieu Idempotency-Key -> 400.
        assertEquals(400, putMark(COORD, confirmedReg, null, "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());
        assertEquals(400, postClose(COORD, shift, null).getResponse().getStatus());

        // Diem danh lan dau (UNMARKED -> PRESENT): khong bat buoc reason, version 0 -> 1.
        String markKey = key();
        String markPayload = "{\"status\":\"PRESENT\",\"expectedVersion\":0,\"reason\":null}";
        var firstMark = putMark(COORD, confirmedReg, markKey, markPayload);
        assertEquals(200, firstMark.getResponse().getStatus());
        JsonNode markedBody = json.readTree(firstMark.getResponse().getContentAsString());
        assertEquals("PRESENT", markedBody.get("status").asText());
        assertEquals(1, markedBody.get("version").asInt());

        // Replay cung key & cung payload phai tra lai dung 200 cu ma khong tang version hay nhan doi audit.
        var replayMark = putMark(COORD, confirmedReg, markKey, markPayload);
        assertEquals(200, replayMark.getResponse().getStatus());
        assertEquals(markedBody, json.readTree(replayMark.getResponse().getContentAsString()));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM audit_logs", Integer.class));

        // Tai su dung key voi noi dung khac -> 409 KEY_REUSED.
        var reused = putMark(COORD, confirmedReg, markKey, "{\"status\":\"ABSENT\",\"expectedVersion\":1,\"reason\":\"Doi\"}");
        assertEquals(409, reused.getResponse().getStatus());
        assertEquals("KEY_REUSED", json.readTree(reused.getResponse().getContentAsString()).get("error").asText());

        // Sua ket qua da diem danh (PRESENT -> ABSENT) khong co reason -> 400 VALIDATION_ERROR.
        var missingReason = putMark(COORD, confirmedReg, key(), "{\"status\":\"ABSENT\",\"expectedVersion\":1,\"reason\":\"   \"}");
        assertEquals(400, missingReason.getResponse().getStatus());
        assertEquals("VALIDATION_ERROR", json.readTree(missingReason.getResponse().getContentAsString()).get("error").asText());

        // ExpectedVersion cu (0 khi hien tai la 1) -> 409 STALE_VERSION.
        var stale = putMark(COORD, confirmedReg, key(), "{\"status\":\"ABSENT\",\"expectedVersion\":0,\"reason\":\"Nhap nham\"}");
        assertEquals(409, stale.getResponse().getStatus());
        assertEquals("STALE_VERSION", json.readTree(stale.getResponse().getContentAsString()).get("error").asText());

        // Dong thoi 2 luong cung expectedVersion = 1: dung 1 luong thanh cong (200), 1 luong 409 STALE_VERSION.
        var executor = Executors.newFixedThreadPool(2);
        var gate = new CountDownLatch(1);
        try {
            List<Future<Integer>> results = new ArrayList<>();
            for (String nextStatus : List.of("ABSENT", "PRESENT")) {
                results.add(executor.submit(() -> {
                    gate.await();
                    return putMark(COORD, confirmedReg, key(),
                        "{\"status\":\"" + nextStatus + "\",\"expectedVersion\":1,\"reason\":\"Cap nhat dong thoi\"}")
                        .getResponse().getStatus();
                }));
            }
            gate.countDown();
            List<Integer> statuses = new ArrayList<>();
            for (var future : results) {
                statuses.add(future.get(15, TimeUnit.SECONDS));
            }
            assertEquals(1, Collections.frequency(statuses, 200));
            assertEquals(1, Collections.frequency(statuses, 409));
        } finally {
            executor.shutdownNow();
        }
        assertEquals(2, jdbc.queryForObject("SELECT version FROM attendances WHERE registration_id = ?", Integer.class, confirmedReg));

        // Reopen tren ca chua chot -> 409 ATTENDANCE_NOT_CLOSED.
        var reopenUnclosed = postReopen(COORD, shift, key(), "{\"reason\":\"Mo thu\"}");
        assertEquals(409, reopenUnclosed.getResponse().getStatus());
        assertEquals("ATTENDANCE_NOT_CLOSED", json.readTree(reopenUnclosed.getResponse().getContentAsString()).get("error").asText());
    }

    @Test
    @DisplayName("T16: Con UNMARKED/thieu hang chan close; ca da chot chan sua; reopen can reason moi mo sua")
    void t16_blocksCloseWhileUnmarkedOrMissingRepairsMissingBlocksClosedEditAndReopensWithReason() throws Exception {
        UUID shift = createShift(CAMPAIGN_A, "Ca T16", -4, -1, "SCHEDULED");
        UUID regExisting = createRegistration(shift, CAMPAIGN_A, USER, "CONFIRMED", true);
        UUID regMissing = createRegistration(shift, CAMPAIGN_A, VOL1, "CONFIRMED", false);

        // GET hien thi ca hang thieu attendances (version = null, missing = true, status = UNMARKED).
        String sheetBody = mvc.perform(get("/api/v1/shifts/" + shift + "/attendance").header("Authorization", "Bearer " + token(COORD)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items.length()").value(2))
            .andReturn().getResponse().getContentAsString();
        JsonNode missingItem = null;
        for (JsonNode item : json.readTree(sheetBody).get("items")) {
            if (regMissing.toString().equals(item.get("registrationId").asText())) {
                missingItem = item;
                break;
            }
        }
        assertNotNull(missingItem);
        assertTrue(missingItem.get("missing").asBoolean());
        assertEquals("UNMARKED", missingItem.get("status").asText());
        assertTrue(missingItem.get("version").isNull());

        // Con 2 nguoi chua diem danh -> chan close (409 ATTENDANCE_INCOMPLETE).
        var incompleteBoth = postClose(COORD, shift, key());
        assertEquals(409, incompleteBoth.getResponse().getStatus());
        JsonNode bothErr = json.readTree(incompleteBoth.getResponse().getContentAsString());
        assertEquals("ATTENDANCE_INCOMPLETE", bothErr.get("error").asText());
        assertEquals(2, bothErr.get("details").get("incomplete").asInt());

        // Diem danh nguoi co san (regExisting -> PRESENT). Van con regMissing bi thieu hang -> van chan close!
        assertEquals(200, putMark(COORD, regExisting, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());
        var incompleteMissing = postClose(COORD, shift, key());
        assertEquals(409, incompleteMissing.getResponse().getStatus());
        assertEquals("ATTENDANCE_INCOMPLETE", json.readTree(incompleteMissing.getResponse().getContentAsString()).get("error").asText());

        // Phuc hoi hang thieu bang expectedVersion = null -> version = 0, missing = false.
        String repairKey = key();
        String repairBody = "{\"status\":\"ABSENT\",\"expectedVersion\":null}";
        var repaired = putMark(COORD, regMissing, repairKey, repairBody);
        assertEquals(200, repaired.getResponse().getStatus());
        JsonNode repairedJson = json.readTree(repaired.getResponse().getContentAsString());
        assertEquals(0, repairedJson.get("version").asInt());
        assertEquals(false, repairedJson.get("missing").asBoolean());

        // Goi lai cung expectedVersion = null voi key khac -> 409 STALE_VERSION; cung key -> replay 200.
        assertEquals(409, putMark(COORD, regMissing, key(), repairBody).getResponse().getStatus());
        assertEquals(200, putMark(COORD, regMissing, repairKey, repairBody).getResponse().getStatus());

        // Du 100% -> close thanh cong.
        var closed = postClose(COORD, shift, key());
        assertEquals(200, closed.getResponse().getStatus());
        JsonNode closedJson = json.readTree(closed.getResponse().getContentAsString());
        assertEquals("COMPLETED", closedJson.get("status").asText());
        assertNotNull(closedJson.get("attendanceClosedAt").asText(null));

        // Close lan nua -> 409 ATTENDANCE_CLOSED.
        var closeAgain = postClose(COORD, shift, key());
        assertEquals(409, closeAgain.getResponse().getStatus());
        assertEquals("ATTENDANCE_CLOSED", json.readTree(closeAgain.getResponse().getContentAsString()).get("error").asText());

        // Ca da chot: chan sua truc tiep (409 ATTENDANCE_CLOSED).
        var directEdit = putMark(COORD, regMissing, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0,\"reason\":\"Sua khi dang chot\"}");
        assertEquals(409, directEdit.getResponse().getStatus());
        assertEquals("ATTENDANCE_CLOSED", json.readTree(directEdit.getResponse().getContentAsString()).get("error").asText());

        // Reopen khong ly do -> 400 VALIDATION_ERROR; co ly do -> 200 va cho phep sua co ly do.
        assertEquals(400, postReopen(COORD, shift, key(), "{\"reason\":\"  \"}").getResponse().getStatus());
        var reopened = postReopen(COORD, shift, key(), "{\"reason\":\"Dieu chinh sai sot T16\"}");
        assertEquals(200, reopened.getResponse().getStatus());
        JsonNode reopenedJson = json.readTree(reopened.getResponse().getContentAsString());
        assertEquals("COMPLETED", reopenedJson.get("status").asText());
        assertTrue(reopenedJson.get("attendanceClosedAt").isNull());

        var editAfterReopen = putMark(COORD, regMissing, key(),
            "{\"status\":\"PRESENT\",\"expectedVersion\":0,\"reason\":\"Co mat sau khi doi chieu\"}");
        assertEquals(200, editAfterReopen.getResponse().getStatus());
        assertEquals(1, json.readTree(editAfterReopen.getResponse().getContentAsString()).get("version").asInt());

        List<String> actions = jdbc.queryForList("SELECT action FROM audit_logs ORDER BY created_at", String.class);
        assertTrue(actions.containsAll(List.of("MARK_ATTENDANCE", "CLOSE_ATTENDANCE", "REOPEN_ATTENDANCE", "EDIT_ATTENDANCE")));
        assertEquals(5, jdbc.queryForObject("SELECT count(*) FROM request_records", Integer.class));
    }

    @Test
    @DisplayName("T12: Reopen & sua diem danh cap nhat bao cao HM10 hien hanh, giu nguyen snapshot cu va audit")
    void t12_reopenEditAndRecloseUpdatesHm10ReportWhileKeepingPublishedSnapshotImmutable() throws Exception {
        UUID shift = createShift(CAMPAIGN_A, "Ca T12", -6, -2, "SCHEDULED");
        UUID reg1 = createRegistration(shift, CAMPAIGN_A, USER, "CONFIRMED", true);
        UUID reg2 = createRegistration(shift, CAMPAIGN_A, VOL1, "CONFIRMED", true);

        // Diem danh ban dau: 1 PRESENT, 1 ABSENT -> chot ca.
        assertEquals(200, putMark(COORD, reg1, key(), "{\"status\":\"PRESENT\",\"expectedVersion\":0}").getResponse().getStatus());
        assertEquals(200, putMark(COORD, reg2, key(), "{\"status\":\"ABSENT\",\"expectedVersion\":0}").getResponse().getStatus());
        assertEquals(200, postClose(COORD, shift, key()).getResponse().getStatus());

        // HM10: tao va cong bo snapshot #1 (50%).
        var draft1Res = mvc.perform(post("/api/v1/campaigns/" + CAMPAIGN_A + "/report-snapshots")
            .header("Authorization", "Bearer " + token(COORD))
            .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andReturn();
        String snap1Id = json.readTree(draft1Res.getResponse().getContentAsString()).get("id").asText();

        mvc.perform(post("/api/v1/report-snapshots/" + snap1Id + "/publish")
            .header("Authorization", "Bearer " + token(COORD))
            .header("Idempotency-Key", key())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"expectedVersion\":0}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("PUBLISHED"))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(50.0));

        // Reopen ca de sua diem danh.
        assertEquals(200, postReopen(COORD, shift, key(), "{\"reason\":\"Bo sung danh sach check-in\"}").getResponse().getStatus());

        // Snapshot cong khai #1 KHONG doi (van 50.0%), trong khi bao cao hien hanh loai ca dang reopen khoi mau chot.
        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN_A + "/reports"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(snap1Id))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(50.0));

        mvc.perform(get("/api/v1/campaigns/" + CAMPAIGN_A + "/report")
            .header("Authorization", "Bearer " + token(COORD)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.metrics.presentCount").value(1))
            .andExpect(jsonPath("$.metrics.participationRate.percent").value(nullValue()))
            .andExpect(jsonPath("$.metrics.attendanceCompletion.numerator").value(0));

        // Khi ca dang reopen (khong con ca nao chot), publish ban nhap moi phai bi chan 409 INVALID_REPORT_STATE.
        var openDraftRes = mvc.perform(post("/api/v1/campaigns/" + CAMPAIGN_A + "/report-snapshots")
            .header("Authorization", "Bearer " + token(COORD))
            .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andReturn();
        String openDraftId = json.readTree(openDraftRes.getResponse().getContentAsString()).get("id").asText();
        mvc.perform(post("/api/v1/report-snapshots/" + openDraftId + "/publish")
            .header("Authorization", "Bearer " + token(COORD))
            .header("Idempotency-Key", key())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"expectedVersion\":0}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.error").value("INVALID_REPORT_STATE"));

        // Sua reg2 tu ABSENT -> PRESENT (bat buoc reason), roi chot lai ca.
        assertEquals(200, putMark(COORD, reg2, key(),
            "{\"status\":\"PRESENT\",\"expectedVersion\":1,\"reason\":\"TNV nop bo sung xac nhan\"}")
            .getResponse().getStatus());
        assertEquals(200, postClose(COORD, shift, key()).getResponse().getStatus());

        // Cong bo snapshot #2 -> #1 tu dong WITHDRAWN (giu nguyen payload 50.0%), cong khai thanh 100.0%.
        var draft2Res = mvc.perform(post("/api/v1/campaigns/" + CAMPAIGN_A + "/report-snapshots")
            .header("Authorization", "Bearer " + token(COORD))
            .header("Idempotency-Key", key()))
            .andExpect(status().isOk())
            .andReturn();
        String snap2Id = json.readTree(draft2Res.getResponse().getContentAsString()).get("id").asText();

        mvc.perform(post("/api/v1/report-snapshots/" + snap2Id + "/publish")
            .header("Authorization", "Bearer " + token(COORD))
            .header("Idempotency-Key", key())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"expectedVersion\":0}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(100.0));

        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN_A + "/reports"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(snap2Id))
            .andExpect(jsonPath("$.payload.metrics.participationRate.percent").value(100.0))
            .andExpect(jsonPath("$.payload.metrics.attendanceCompletion.percent").value(100.0));

        String snap1Status = jdbc.queryForObject("SELECT status FROM report_snapshots WHERE id = ?::uuid", String.class, snap1Id);
        assertEquals("WITHDRAWN", snap1Status);
        assertEquals(2, jdbc.queryForObject("SELECT count(*) FROM audit_logs WHERE action = 'CLOSE_ATTENDANCE'", Integer.class));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM audit_logs WHERE action = 'REOPEN_ATTENDANCE'", Integer.class));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM audit_logs WHERE action = 'EDIT_ATTENDANCE'", Integer.class));
    }
}
