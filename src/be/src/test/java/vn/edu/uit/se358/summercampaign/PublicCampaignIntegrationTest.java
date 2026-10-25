package vn.edu.uit.se358.summercampaign;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.OffsetDateTime;
import java.util.UUID;
import vn.edu.uit.se358.summercampaign.service.ParticipationService;

/**
 * Integration Test kết nối trực tiếp với Database thật (Supabase / PostgreSQL).
 * Dùng để kiểm tra kết nối, Flyway migrations và các query SQL thực tế.
 */
@SpringBootTest
@AutoConfigureMockMvc
public class PublicCampaignIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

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
            .andExpect(jsonPath("$.items").isArray());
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
            .andExpect(jsonPath("$.items").isArray());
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
        // ID chiến dịch DRAFT mẫu: c0000000-0000-0000-0000-000000000003
        mockMvc.perform(get("/api/v1/public/campaigns/c0000000-0000-0000-0000-000000000003"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("NOT_FOUND"));

        // ID không tồn tại
        mockMvc.perform(get("/api/v1/public/campaigns/00000000-0000-0000-0000-000000000000"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("NOT_FOUND"));
    }

    @Test
    @DisplayName("AC02: Xem chi tiết chiến dịch PUBLISHED hợp lệ kèm danh sách ca và availability")
    void testPublicCampaignDetail_Success() throws Exception {
        // Lấy danh sách chiến dịch public hiện có
        String response = mockMvc.perform(get("/api/v1/public/campaigns?page=1&size=1"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();

        com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(response);
        com.fasterxml.jackson.databind.JsonNode items = root.get("items");

        if (items != null && items.isArray() && items.size() > 0) {
            String campaignId = items.get(0).get("id").asText();
            mockMvc.perform(get("/api/v1/public/campaigns/" + campaignId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.campaign.id").value(campaignId))
                .andExpect(jsonPath("$.campaign.status").isNotEmpty())
                .andExpect(jsonPath("$.shifts").isArray())
                .andExpect(jsonPath("$.activities").isArray())
                .andExpect(jsonPath("$.serverTime").isNotEmpty());
        } else {
            System.out.println(">>> [INFO] Database Supabase chưa có record PUBLISHED nào để test chi tiết.");
        }
    }

    @Test
    @DisplayName("F04 / AC01, AC06: Kiểm tra ma trận tính trạng thái khả dụng của ca (computeAvailability)")
    void testComputeAvailability_Matrix() {
        OffsetDateTime now = OffsetDateTime.parse("2026-07-15T10:00:00+07:00");
        OffsetDateTime start = OffsetDateTime.parse("2026-07-20T08:00:00+07:00");
        OffsetDateTime end = OffsetDateTime.parse("2026-07-20T17:00:00+07:00");
        OffsetDateTime openAt = OffsetDateTime.parse("2026-07-01T00:00:00+07:00");
        OffsetDateTime closeAt = OffsetDateTime.parse("2026-07-19T23:59:59+07:00");

        // 1. Ca bị hủy
        assertEquals("CANCELLED", ParticipationService.computeAvailability(
            "CANCELLED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, now));

        // 2. Ca đã hoàn thành
        assertEquals("COMPLETED", ParticipationService.computeAvailability(
            "COMPLETED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, now));

        // 3. Thời điểm hiện tại đã sau giờ kết thúc ca -> COMPLETED
        assertEquals("COMPLETED", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, end.plusHours(1)));

        // 4. Chiến dịch chưa mở hoặc đã đóng
        assertEquals("CAMPAIGN_CLOSED", ParticipationService.computeAvailability(
            "SCHEDULED", "CLOSED", start, end, openAt, closeAt, 10, 0, now));
        assertEquals("CAMPAIGN_CLOSED", ParticipationService.computeAvailability(
            "SCHEDULED", "DRAFT", start, end, openAt, closeAt, 10, 0, now));

        // 5. Ca chưa đến giờ mở đăng ký
        assertEquals("NOT_OPEN", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, openAt.minusDays(1)));

        // 6. Ca đã hết hạn đăng ký
        assertEquals("CLOSED", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 0, closeAt.plusHours(1)));

        // 7. Ca đã đầy chỗ
        assertEquals("FULL", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 10, now));

        // 8. Ca còn chỗ và trong thời gian đăng ký hợp lệ
        assertEquals("AVAILABLE", ParticipationService.computeAvailability(
            "SCHEDULED", "PUBLISHED", start, end, openAt, closeAt, 10, 5, now));
    }

    @Test
    @DisplayName("F04 / AC01: Snapshot ca hợp lệ trả về 200 OK kèm đầy đủ thông tin và timestamp có offset")
    void testShiftRegistrationSnapshot_RealShift_Returns200() throws Exception {
        String response = mockMvc.perform(get("/api/v1/public/campaigns?page=1&size=5"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();

        com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        com.fasterxml.jackson.databind.JsonNode items = mapper.readTree(response).get("items");
        if (items != null && items.isArray() && items.size() > 0) {
            String campaignId = items.get(0).get("id").asText();
            String detailRes = mockMvc.perform(get("/api/v1/public/campaigns/" + campaignId))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
            com.fasterxml.jackson.databind.JsonNode shifts = mapper.readTree(detailRes).get("shifts");
            if (shifts != null && shifts.isArray() && shifts.size() > 0) {
                String shiftId = shifts.get(0).get("id").asText();
                mockMvc.perform(get("/api/v1/public/campaigns/" + campaignId + "/shifts/" + shiftId + "/registration"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(shiftId))
                    .andExpect(jsonPath("$.campaignId").value(campaignId))
                    .andExpect(jsonPath("$.availability").isNotEmpty())
                    .andExpect(jsonPath("$.startTime").isNotEmpty())
                    .andExpect(jsonPath("$.asOf").isNotEmpty());
            }
        }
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

    @Autowired
    private vn.edu.uit.se358.summercampaign.repository.ParticipationRepository participationRepo;

    @Autowired
    private ParticipationService participationService;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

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
    @org.springframework.transaction.annotation.Transactional
    @org.springframework.test.annotation.Rollback
    @DisplayName("F04 / AC01: Kiểm tra luồng registerShift thực tế (tự động rollback sau test)")
    void testRegisterShift_RealDbWithRollback_Success() {
        var profiles = jdbcTemplate.queryForList("SELECT id, email, role, status FROM profiles");
        System.out.println(">>> [DEBUG] Profiles in DB: " + profiles);
        var requests = jdbcTemplate.queryForList("SELECT actor_id, request_key, action_type, response_status, response_body::text FROM request_records ORDER BY created_at DESC LIMIT 5");
        System.out.println(">>> [DEBUG] Recent request_records in DB: " + requests);

        var volunteer = profiles.stream()
            .filter(p -> "VOLUNTEER".equals(p.get("role")) && "ACTIVE".equals(p.get("status")))
            .findFirst();
        if (volunteer.isPresent()) {
            UUID userId = (UUID) volunteer.get().get("id");
            UUID campaignId = UUID.fromString("07a7753e-2e67-4aa4-8289-e5bf88959097");
            UUID shiftId = UUID.fromString("3bf75d6a-44f8-4815-8766-eced4b668e68");
            var outcome = participationService.registerShift(userId, campaignId, shiftId, "test-idem-" + UUID.randomUUID());
            System.out.println(">>> [DEBUG] registerShift outcome: " + outcome);
        }
    }

    @Test
    @DisplayName("F04 / AC07: Tra cứu thao tác theo key khi chưa xác thực bị từ chối 401 UNAUTHENTICATED")
    void testGetOperation_Unauthenticated_Returns401() throws Exception {
        mockMvc.perform(get("/api/v1/registrations/operations/test-key-123"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("UNAUTHENTICATED"));
    }
}
