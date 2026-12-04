package vn.edu.uit.se358.summercampaign;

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
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Base64;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** HM12 AC02: điều phối viên lưu ảnh chiến dịch thật, trang công khai chỉ thấy ảnh khi chiến dịch đã công bố. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CampaignImageIntegrationTest {

    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID CAMPAIGN_ID = UUID.fromString("c0000000-0000-0000-0000-0000000000a1");
    static final String BASE = "/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/image";
    static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0x0D};

    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;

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
        jdbc.execute("TRUNCATE audit_logs, request_records, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");
        jdbc.update("UPDATE profiles SET role = 'PRIMARY_COORDINATOR', status = 'ACTIVE' WHERE id = ?", ADMIN);
        jdbc.update("UPDATE profiles SET role = 'VOLUNTEER', status = 'ACTIVE' WHERE id = ?", USER);
        jdbc.update("""
            INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by, version)
            VALUES (?, 'ANH2028', 'Chiến dịch thử ảnh', 'Bến Tre', '2028-07-01', '2028-07-31', 'DRAFT', ?, 0)
        """, CAMPAIGN_ID, ADMIN);
    }

    static String dataUrl(String type, byte[] data) {
        return "{\"dataUrl\":\"data:" + type + ";base64," + Base64.getEncoder().encodeToString(data) + "\"}";
    }

    String bearer(UUID actor) throws Exception {
        return "Bearer " + Hm1IntegrationTest.token(actor);
    }

    @Test
    @DisplayName("Lưu ảnh PNG: đọc lại được, chiến dịch có imageUpdatedAt, ảnh nháp chưa công khai")
    void saveReadAndPublicVisibility() throws Exception {
        mvc.perform(put(BASE).header("Authorization", bearer(ADMIN))
                .contentType(MediaType.APPLICATION_JSON).content(dataUrl("image/png", PNG)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.updatedAt").isNotEmpty());

        mvc.perform(get(BASE).header("Authorization", bearer(ADMIN)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.dataUrl").value("data:image/png;base64," + Base64.getEncoder().encodeToString(PNG)));
        mvc.perform(get("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID).header("Authorization", bearer(ADMIN)))
            .andExpect(jsonPath("$.imageUpdatedAt").isNotEmpty());

        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN_ID + "/image")).andExpect(status().isNotFound());

        jdbc.update("UPDATE campaigns SET status = 'PUBLISHED' WHERE id = ?", CAMPAIGN_ID);
        byte[] body = mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN_ID + "/image"))
            .andExpect(status().isOk())
            .andExpect(content().contentType("image/png"))
            .andExpect(header().string("X-Content-Type-Options", "nosniff"))
            .andReturn().getResponse().getContentAsByteArray();
        assertEquals(Arrays.toString(PNG), Arrays.toString(body));
        mvc.perform(get("/api/v1/public/campaigns?page=1&size=10"))
            .andExpect(jsonPath("$.items[0].imageUpdatedAt").isNotEmpty());
    }

    @Test
    @DisplayName("Thay ảnh ghi đè ảnh cũ, xóa ảnh thì đọc lại trả 404")
    void replaceThenDelete() throws Exception {
        byte[] jpeg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0, 0x10};
        mvc.perform(put(BASE).header("Authorization", bearer(ADMIN))
            .contentType(MediaType.APPLICATION_JSON).content(dataUrl("image/png", PNG))).andExpect(status().isOk());
        mvc.perform(put(BASE).header("Authorization", bearer(ADMIN))
            .contentType(MediaType.APPLICATION_JSON).content(dataUrl("image/jpeg", jpeg))).andExpect(status().isOk());
        assertEquals("image/jpeg", jdbc.queryForObject("SELECT content_type FROM campaign_images WHERE campaign_id = ?", String.class, CAMPAIGN_ID));
        assertEquals(1, jdbc.queryForObject("SELECT COUNT(*) FROM campaign_images", Integer.class));

        mvc.perform(delete(BASE).header("Authorization", bearer(ADMIN))).andExpect(status().isNoContent());
        mvc.perform(get(BASE).header("Authorization", bearer(ADMIN))).andExpect(status().isNotFound());
        // Xóa lần hai không còn ảnh: vẫn 204 nhưng không ghi thêm nhật ký.
        mvc.perform(delete(BASE).header("Authorization", bearer(ADMIN))).andExpect(status().isNoContent());

        assertEquals(2, jdbc.queryForObject("""
            SELECT COUNT(*) FROM audit_logs WHERE action = 'CAMPAIGN_IMAGE_SAVED' AND target_type = 'campaign_images'
              AND target_id = ? AND actor_id = ?""", Integer.class, CAMPAIGN_ID, ADMIN));
        assertEquals(1, jdbc.queryForObject("""
            SELECT COUNT(*) FROM audit_logs WHERE action = 'CAMPAIGN_IMAGE_SAVED'
              AND details->>'contentType' = 'image/jpeg' AND (details->>'bytes')::int = 6""", Integer.class));
        assertEquals(1, jdbc.queryForObject("""
            SELECT COUNT(*) FROM audit_logs WHERE action = 'CAMPAIGN_IMAGE_DELETED' AND target_id = ? AND actor_id = ?""",
            Integer.class, CAMPAIGN_ID, ADMIN));
    }

    @Test
    @DisplayName("Từ chối tệp khai sai loại, loại không hỗ trợ và ảnh quá 1 MB; không lưu gì")
    void rejectsInvalidImages() throws Exception {
        byte[] tooBig = new byte[1024 * 1024 + 1];
        System.arraycopy(PNG, 0, tooBig, 0, PNG.length);
        for (String body : new String[] {
            dataUrl("image/jpeg", PNG),
            dataUrl("image/svg+xml", "<svg/>".getBytes()),
            dataUrl("image/png", tooBig),
            "{\"dataUrl\":\"data:image/png;base64,@@@\"}",
            "{\"dataUrl\":\"https://example.com/a.png\"}",
        }) {
            mvc.perform(put(BASE).header("Authorization", bearer(ADMIN))
                    .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.image", containsString("1 MB")));
        }
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM campaign_images", Integer.class));
    }

    @Test
    @DisplayName("Chưa đăng nhập bị 401, tình nguyện viên và điều phối viên chưa được phân công bị 403")
    void requiresCoordinator() throws Exception {
        mvc.perform(put(BASE).contentType(MediaType.APPLICATION_JSON).content(dataUrl("image/png", PNG)))
            .andExpect(status().isUnauthorized());
        mvc.perform(put(BASE).header("Authorization", bearer(USER))
                .contentType(MediaType.APPLICATION_JSON).content(dataUrl("image/png", PNG)))
            .andExpect(status().isForbidden());

        // COORDINATOR không có dòng coordinator_assignments cho chiến dịch này.
        jdbc.update("UPDATE profiles SET role = 'COORDINATOR' WHERE id = ?", USER);
        mvc.perform(put(BASE).header("Authorization", bearer(USER))
                .contentType(MediaType.APPLICATION_JSON).content(dataUrl("image/png", PNG)))
            .andExpect(status().isForbidden());
        mvc.perform(get(BASE).header("Authorization", bearer(USER))).andExpect(status().isForbidden());
        mvc.perform(delete(BASE).header("Authorization", bearer(USER))).andExpect(status().isForbidden());
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM campaign_images", Integer.class));
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM audit_logs WHERE target_type = 'campaign_images'", Integer.class));
    }
}
