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
import org.springframework.test.annotation.Rollback;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import vn.edu.uit.se358.summercampaign.repository.ParticipationRepository;
import vn.edu.uit.se358.summercampaign.service.ParticipationService;

import java.time.OffsetDateTime;
import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Integration Test tự chủ trên PostgreSQL nhúng (EmbeddedPostgres) dùng schema & migration thật.
 */
@SpringBootTest
@AutoConfigureMockMvc
public class PublicCampaignIntegrationTest {
    private static final UUID PUBLISHED_CAMPAIGN = UUID.fromString("07a7753e-2e67-4aa4-8289-e5bf88959097");
    private static final UUID DRAFT_CAMPAIGN = UUID.fromString("c0000000-0000-0000-0000-000000000003");
    private static final UUID OPEN_SHIFT = UUID.fromString("3bf75d6a-44f8-4815-8766-eced4b668e68");
    private static final UUID ACTIVITY_ID = UUID.fromString("d3000000-0000-0000-0000-000000000001");
    private static final UUID PUBLIC_VOLUNTEER = UUID.fromString("a3000000-0000-0000-0000-000000000001");

    @Autowired private MockMvc mockMvc;
    @Autowired private ParticipationRepository participationRepo;
    @Autowired private ParticipationService participationService;
    @Autowired private JdbcTemplate jdbcTemplate;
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
    void resetAndSeed() {
        tx.executeWithoutResult(status -> {
            jdbcTemplate.execute("SET LOCAL session_replication_role = replica");
            try {
                jdbcTemplate.execute("TRUNCATE audit_logs, request_records, report_snapshots, attendances, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");
                jdbcTemplate.update("UPDATE profiles SET role='PRIMARY_COORDINATOR', status='ACTIVE' WHERE id=?", Hm1IntegrationTest.ADMIN);
                jdbcTemplate.update("UPDATE profiles SET role='VOLUNTEER', status='ACTIVE' WHERE id=?", Hm1IntegrationTest.USER);
                jdbcTemplate.update("""
                    INSERT INTO profiles (id, email, full_name, role, status)
                    VALUES (?, 'vol.public@example.com', 'Tình nguyện viên thử nghiệm', 'VOLUNTEER', 'ACTIVE')
                    ON CONFLICT (id) DO UPDATE SET role='VOLUNTEER', status='ACTIVE'
                    """, PUBLIC_VOLUNTEER);
                jdbcTemplate.update("""
                    INSERT INTO campaigns (id, code, title, description, location, start_date, end_date, status, created_by)
                    VALUES (?, 'BT-PUB-01', 'Mùa Hè Xanh Bến Tre', 'Chiến dịch công khai kiểm thử', 'Bến Tre', CURRENT_DATE - 5, CURRENT_DATE + 30, 'PUBLISHED', ?),
                           (?, 'DRAFT-01', 'Chiến dịch nháp', 'Chưa công bố', 'Cần Giờ', CURRENT_DATE + 1, CURRENT_DATE + 15, 'DRAFT', ?)
                    """, PUBLISHED_CAMPAIGN, Hm1IntegrationTest.ADMIN, DRAFT_CAMPAIGN, Hm1IntegrationTest.ADMIN);
                jdbcTemplate.update("INSERT INTO activities (id, campaign_id, name, description) VALUES (?, ?, 'Trồng cây xanh', 'Hoạt động môi trường')",
                    ACTIVITY_ID, PUBLISHED_CAMPAIGN);
                jdbcTemplate.update("""
                    INSERT INTO shifts (id, campaign_id, activity_id, name, location, start_time, end_time,
                                        registration_open_at, registration_close_at, transfer_cancel_deadline, capacity, status)
                    VALUES (?, ?, ?, 'Ca sáng Bến Tre', 'Bến Tre',
                            clock_timestamp() + interval '5 days',
                            clock_timestamp() + interval '5 days' + interval '4 hours',
                            clock_timestamp() - interval '2 days',
                            clock_timestamp() + interval '4 days',
                            clock_timestamp() + interval '4 days',
                            10, 'SCHEDULED')
                    """, OPEN_SHIFT, PUBLISHED_CAMPAIGN, ACTIVITY_ID);
            } finally {
                jdbcTemplate.execute("SET LOCAL session_replication_role = origin");
            }
        });
    }

    @Test
    @DisplayName("AC01, AC04: Khách vãng lai xem danh sách công khai có phân trang và serverTime")
    void testListPublicCampaigns_Success() throws Exception {
        mockMvc.perform(get("/api/v1/public/campaigns")
                .param("page", "1")
                .param("size", "10")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.page").value(1))
            .andExpect(jsonPath("$.pageSize").value(10))
            .andExpect(jsonPath("$.serverTime").isNotEmpty())
            .andExpect(jsonPath("$.items").isArray())
            .andExpect(jsonPath("$.items[0].id").value(PUBLISHED_CAMPAIGN.toString()));
    }

    @Test
    @DisplayName("AC04: Tìm kiếm theo từ khóa 'Bến Tre' và lọc còn chỗ")
    void testFilterKeywordAndSlots_Success() throws Exception {
        mockMvc.perform(get("/api/v1/public/campaigns")
                .param("q", "Bến Tre")
                .param("hasSlots", "true")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.serverTime").isNotEmpty())
            .andExpect(jsonPath("$.items.length()").value(1))
            .andExpect(jsonPath("$.items[0].id").value(PUBLISHED_CAMPAIGN.toString()));
    }

    @Test
    @DisplayName("AC05: Từ chối yêu cầu khi fromDate lớn hơn toDate (HTTP 400)")
    void testInvalidDateRange_Returns400() throws Exception {
        mockMvc.perform(get("/api/v1/public/campaigns")
                .param("fromDate", "2026-12-31")
                .param("toDate", "2026-01-01")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"))
            .andExpect(jsonPath("$.message", containsString("fromDate")));
    }

    @Test
    @DisplayName("AC05: Từ chối yêu cầu khi tham số page < 1 hoặc size < 1 (HTTP 400)")
    void testInvalidPagination_Returns400() throws Exception {
        mockMvc.perform(get("/api/v1/public/campaigns")
                .param("page", "0")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));

        mockMvc.perform(get("/api/v1/public/campaigns")
                .param("size", "0")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("AC03: Chặn chiến dịch DRAFT hoặc ID không tồn tại (HTTP 404)")
    void testDraftOrNonExistentCampaign_Returns404() throws Exception {
        mockMvc.perform(get("/api/v1/public/campaigns/" + DRAFT_CAMPAIGN))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("NOT_FOUND"));

        mockMvc.perform(get("/api/v1/public/campaigns/00000000-0000-0000-0000-000000000000"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("NOT_FOUND"));
    }

    @Test
    @DisplayName("AC02: Xem chi tiết chiến dịch PUBLISHED hợp lệ kèm danh sách ca và availability")
    void testPublicCampaignDetail_Success() throws Exception {
        String response = mockMvc.perform(get("/api/v1/public/campaigns?page=1&size=1"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();

        JsonNode items = json.readTree(response).get("items");
        assertTrue(items != null && items.isArray() && items.size() > 0);

        String campaignId = items.get(0).get("id").asText();
        mockMvc.perform(get("/api/v1/public/campaigns/" + campaignId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.campaign.id").value(campaignId))
            .andExpect(jsonPath("$.campaign.status").value("OPEN"))
            .andExpect(jsonPath("$.shifts.length()").value(1))
            .andExpect(jsonPath("$.activities.length()").value(1))
            .andExpect(jsonPath("$.serverTime").isNotEmpty());
    }

    @Test
    @DisplayName("F04 / AC01, AC06: Kiểm tra ma trận tính trạng thái khả dụng của ca (computeAvailability)")
    void testComputeAvailability_Matrix() {
        OffsetDateTime now = OffsetDateTime.parse("2026-07-15T10:00:00+07:00");
        OffsetDateTime start = OffsetDateTime.parse("2026-07-20T08:00:00+07:00");
        OffsetDateTime end = OffsetDateTime.parse("2026-07-20T17:00:00+07:00");
        OffsetDateTime openAt = OffsetDateTime.parse("2026-07-01T00:00:00+07:00");
        OffsetDateTime closeAt = OffsetDateTime.parse("2026-07-19T23:59:59+07:00");

        assertEquals("CANCELLED", ParticipationService.computeAvailability(
            "CANCELLED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, now));
        assertEquals("COMPLETED", ParticipationService.computeAvailability(
            "COMPLETED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, now));
        assertEquals("COMPLETED", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, end.plusHours(1)));
        assertEquals("CAMPAIGN_CLOSED", ParticipationService.computeAvailability(
            "SCHEDULED", "CLOSED", start, end, openAt, closeAt, 10, 0, now));
        assertEquals("CAMPAIGN_CLOSED", ParticipationService.computeAvailability(
            "SCHEDULED", "DRAFT", start, end, openAt, closeAt, 10, 0, now));
        assertEquals("NOT_OPEN", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, openAt.minusDays(1)));
        assertEquals("CLOSED", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, closeAt.plusHours(1)));
        assertEquals("FULL", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 10, now));
        assertEquals("AVAILABLE", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 5, now));
    }

    @Test
    @DisplayName("F04 / AC01: Snapshot ca hợp lệ trả về 200 OK kèm đầy đủ thông tin và timestamp có offset")
    void testShiftRegistrationSnapshot_RealShift_Returns200() throws Exception {
        mockMvc.perform(get("/api/v1/public/campaigns/" + PUBLISHED_CAMPAIGN + "/shifts/" + OPEN_SHIFT + "/registration"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(OPEN_SHIFT.toString()))
            .andExpect(jsonPath("$.campaignId").value(PUBLISHED_CAMPAIGN.toString()))
            .andExpect(jsonPath("$.availability").value("AVAILABLE"))
            .andExpect(jsonPath("$.startTime").isNotEmpty())
            .andExpect(jsonPath("$.asOf").isNotEmpty());
    }

    @Test
    @DisplayName("F04 / AC01, AC06: Snapshot ca không tồn tại trả về 404 NOT_FOUND")
    void testShiftRegistrationSnapshot_NotFound_Returns404() throws Exception {
        UUID fakeCampaign = UUID.fromString("00000000-0000-0000-0000-000000000001");
        UUID fakeShift = UUID.fromString("00000000-0000-0000-0000-000000000002");

        mockMvc.perform(get("/api/v1/public/campaigns/" + fakeCampaign + "/shifts/" + fakeShift + "/registration"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("NOT_FOUND"));
    }

    @Test
    @DisplayName("F04 / AC05: Đăng ký ca không có token xác thực bị từ chối 401 UNAUTHENTICATED")
    void testRegisterShift_Unauthenticated_Returns401() throws Exception {
        mockMvc.perform(post("/api/v1/registrations")
                .header("Idempotency-Key", "test-key-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"campaignId\":\"" + UUID.randomUUID() + "\",\"shiftId\":\"" + UUID.randomUUID() + "\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("UNAUTHENTICATED"));
    }

    @Test
    @DisplayName("F04 / AC03: Kiểm tra trùng lịch với excludeShiftId = null không gây lỗi SQL")
    void testHasScheduleConflict_NullExcludeShiftId_Success() {
        boolean conflict = participationRepo.hasScheduleConflict(
            UUID.randomUUID(),
            OffsetDateTime.parse("2026-10-27T08:00:00+07:00"),
            OffsetDateTime.parse("2026-10-27T12:00:00+07:00"),
            null
        );
        assertEquals(false, conflict);
    }

    @Test
    @Transactional
    @Rollback
    @DisplayName("F04 / AC01: Kiểm tra luồng registerShift thực tế (tự động rollback sau test)")
    void testRegisterShift_RealDbWithRollback_Success() {
        var outcome = participationService.registerShift(
            PUBLIC_VOLUNTEER, PUBLISHED_CAMPAIGN, OPEN_SHIFT, "test-idem-" + UUID.randomUUID());
        assertEquals("confirmed", outcome.get("status"));
    }

    @Test
    @DisplayName("F04 / AC07: Tra cứu thao tác theo key khi chưa xác thực bị từ chối 401 UNAUTHENTICATED")
    void testGetOperation_Unauthenticated_Returns401() throws Exception {
        mockMvc.perform(get("/api/v1/registrations/operations/test-key-123"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("UNAUTHENTICATED"));
    }
}
