package vn.edu.uit.se358.summercampaign;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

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
}
