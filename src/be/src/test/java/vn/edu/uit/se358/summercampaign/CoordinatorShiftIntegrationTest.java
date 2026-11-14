package vn.edu.uit.se358.summercampaign;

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
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "app.hm4-test=true")
@AutoConfigureMockMvc
@Transactional
public class CoordinatorShiftIntegrationTest {

    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID CAMPAIGN_ID = UUID.fromString("c0000000-0000-0000-0000-000000000001");
    static final UUID ACTIVITY_ID = UUID.fromString("d0000000-0000-0000-0000-000000000001");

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
        jdbc.execute("TRUNCATE audit_logs, request_records, registrations, shifts, activities, coordinator_assignments, campaigns CASCADE");

        jdbc.update("UPDATE profiles SET role = 'PRIMARY_COORDINATOR', status = 'ACTIVE' WHERE id = ?", ADMIN);
        jdbc.update("UPDATE profiles SET role = 'VOLUNTEER', status = 'ACTIVE' WHERE id = ?", USER);

        // Tạo chiến dịch nháp DRAFT diễn ra trong tháng 07/2028 (ngày cố định trong tương lai để ca chưa bắt đầu khi chạy test)
        jdbc.update("""
            INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by, version)
            VALUES (?, 'MHX2026', 'Chiến dịch Mùa Hè Xanh', 'Bến Tre', '2028-07-01', '2028-07-31', 'DRAFT', ?, 0)
        """, CAMPAIGN_ID, ADMIN);

        // Tạo hoạt động
        jdbc.update("""
            INSERT INTO activities (id, campaign_id, name, description)
            VALUES (?, ?, 'Hoạt động Xây cầu', 'Xây cầu giao thông nông thôn')
        """, ACTIVITY_ID, CAMPAIGN_ID);
    }

    String token(UUID actor) throws Exception {
        return Hm1IntegrationTest.token(actor);
    }

    @Test
    @DisplayName("Từ chối truy cập API điều phối khi chưa xác thực (HTTP 401)")
    void testUnauthorizedWithoutToken() throws Exception {
        mvc.perform(get("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/shifts"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Không cho phép công bố chiến dịch khi chưa có ca hợp lệ")
    void testPublishCampaignWithoutShifts_Returns400() throws Exception {
        mvc.perform(post("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/publish")
                .header("Authorization", "Bearer " + token(ADMIN)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("VALIDATION"));
    }

    @Test
    @DisplayName("Sửa ca không gắn được sang hoạt động của chiến dịch khác")
    void testUpdateShiftWithForeignActivity_Returns404() throws Exception {
        UUID otherCampaign = UUID.fromString("c0000000-0000-0000-0000-000000000002");
        UUID otherActivity = UUID.fromString("d0000000-0000-0000-0000-000000000002");
        UUID shiftId = UUID.fromString("f0000000-0000-0000-0000-000000000009");
        jdbc.update("""
            INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by, version)
            VALUES (?, 'KHAC', 'Chiến dịch khác', 'Cần Thơ', '2028-07-01', '2028-07-31', 'DRAFT', ?, 0)
        """, otherCampaign, ADMIN);
        jdbc.update("INSERT INTO activities (id, campaign_id, name, description) VALUES (?, ?, 'Hoạt động khác', null)",
            otherActivity, otherCampaign);
        jdbc.update("""
            INSERT INTO shifts (id, campaign_id, activity_id, name, location, start_time, end_time,
                                registration_open_at, registration_close_at, transfer_cancel_deadline, capacity, status, version)
            VALUES (?, ?, ?, 'Ca A', 'Bến Tre', '2028-07-05T07:00:00+07:00', '2028-07-05T11:00:00+07:00',
                    '2026-06-15T00:00:00+07:00', '2028-07-04T18:00:00+07:00', '2028-07-04T18:00:00+07:00', 10, 'SCHEDULED', 0)
        """, shiftId, CAMPAIGN_ID, ACTIVITY_ID);

        mvc.perform(put("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/activities/" + otherActivity + "/shifts/" + shiftId)
                .header("Authorization", "Bearer " + token(ADMIN))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"version": 0, "draft": {"name": "Ca A", "location": "Bến Tre",
                      "startTime": "2028-07-05T07:00:00+07:00", "endTime": "2028-07-05T11:00:00+07:00",
                      "registrationOpenAt": "2026-06-15T00:00:00+07:00", "registrationCloseAt": "2028-07-04T18:00:00+07:00",
                      "transferCancelDeadline": "2028-07-04T18:00:00+07:00", "capacity": 10}}
                """))
            .andExpect(status().isNotFound());

        org.junit.jupiter.api.Assertions.assertEquals(ACTIVITY_ID, jdbc.queryForObject("SELECT activity_id FROM shifts WHERE id = ?", UUID.class, shiftId));
    }

    @Test
    @DisplayName("Tạo ca thành công và danh sách ca hiển thị đúng")
    void testCreateShiftAndList() throws Exception {
        String shiftDraftJson = """
            {
              "draft": {
                "name": "Ca sáng đổ bê tông",
                "location": "Xã An Khánh, Bến Tre",
                "startTime": "2028-07-05T07:00:00+07:00",
                "endTime": "2028-07-05T11:30:00+07:00",
                "registrationOpenAt": "2026-06-15T00:00:00+07:00",
                "registrationCloseAt": "2028-07-04T18:00:00+07:00",
                "transferCancelDeadline": "2028-07-04T18:00:00+07:00",
                "capacity": 25
              }
            }
        """;

        var result = mvc.perform(post("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/activities/" + ACTIVITY_ID + "/shifts")
                .header("Authorization", "Bearer " + token(ADMIN))
                .contentType(MediaType.APPLICATION_JSON)
                .content(shiftDraftJson))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("CONFIRMED"))
            .andExpect(jsonPath("$.data.name").value("Ca sáng đổ bê tông"))
            .andExpect(jsonPath("$.data.capacity").value(25))
            .andReturn();

        String shiftId = json.readTree(result.getResponse().getContentAsString()).at("/data/id").asText();

        // Kiểm tra danh sách ca
        mvc.perform(get("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/shifts")
                .header("Authorization", "Bearer " + token(ADMIN)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)))
            .andExpect(jsonPath("$[0].id").value(shiftId))
            .andExpect(jsonPath("$[0].canEdit").value(true))
            .andExpect(jsonPath("$[0].canCancel").value(true));
    }

    @Test
    @DisplayName("Từ chối tạo ca có ngày nằm ngoài thời gian chiến dịch")
    void testCreateShiftOutsideCampaignDates_Returns400() throws Exception {
        String invalidShiftJson = """
            {
              "draft": {
                "name": "Ca quá hạn",
                "location": "Bến Tre",
                "startTime": "2028-08-05T07:00:00+07:00",
                "endTime": "2028-08-05T11:30:00+07:00",
                "registrationOpenAt": "2026-06-15T00:00:00+07:00",
                "registrationCloseAt": "2028-07-04T18:00:00+07:00",
                "transferCancelDeadline": "2028-07-04T18:00:00+07:00",
                "capacity": 20
              }
            }
        """;

        mvc.perform(post("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/activities/" + ACTIVITY_ID + "/shifts")
                .header("Authorization", "Bearer " + token(ADMIN))
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidShiftJson))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("VALIDATION"));
    }

    @Test
    @DisplayName("Công bố và đóng chiến dịch thành công sau khi có ca")
    void testPublishAndCloseCampaign_Success() throws Exception {
        // Tạo 1 ca trước
        UUID shiftId = UUID.randomUUID();
        jdbc.update("""
            INSERT INTO shifts (id, campaign_id, activity_id, name, location, start_time, end_time,
                                registration_open_at, registration_close_at, transfer_cancel_deadline,
                                capacity, status, version)
            VALUES (?, ?, ?, 'Ca thử', 'Trụ sở xã', '2028-07-10T07:00:00+07:00', '2028-07-10T11:00:00+07:00',
                    '2026-06-20T00:00:00+07:00', '2028-07-09T18:00:00+07:00', '2028-07-09T18:00:00+07:00',
                    15, 'SCHEDULED', 0)
        """, shiftId, CAMPAIGN_ID, ACTIVITY_ID);

        // Công bố chiến dịch
        mvc.perform(post("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/publish")
                .header("Authorization", "Bearer " + token(ADMIN)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("PUBLISHED"));
        // L-13: trạng thái phải được lưu thật trong CSDL.
        org.junit.jupiter.api.Assertions.assertEquals("PUBLISHED",
            jdbc.queryForObject("SELECT status FROM campaigns WHERE id = ?", String.class, CAMPAIGN_ID));

        // Đóng chiến dịch
        mvc.perform(post("/api/v1/coordinator/campaigns/" + CAMPAIGN_ID + "/close")
                .header("Authorization", "Bearer " + token(ADMIN)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("CLOSED"));
        org.junit.jupiter.api.Assertions.assertEquals("CLOSED",
            jdbc.queryForObject("SELECT status FROM campaigns WHERE id = ?", String.class, CAMPAIGN_ID));
    }

    @Test
    @DisplayName("Hủy ca trước giờ bắt đầu thành công và hủy các đăng ký confirmed liên quan")
    void testCancelShift_Success() throws Exception {
        UUID shiftId = UUID.randomUUID();
        jdbc.update("""
            INSERT INTO shifts (id, campaign_id, activity_id, name, location, start_time, end_time,
                                registration_open_at, registration_close_at, transfer_cancel_deadline,
                                capacity, status, version)
            VALUES (?, ?, ?, 'Ca chuẩn bị hủy', 'Trụ sở xã', '2028-07-20T07:00:00+07:00', '2028-07-20T11:00:00+07:00',
                    '2026-06-20T00:00:00+07:00', '2028-07-19T18:00:00+07:00', '2028-07-19T18:00:00+07:00',
                    15, 'SCHEDULED', 0)
        """, shiftId, CAMPAIGN_ID, ACTIVITY_ID);

        // Trigger guard_registration_write chỉ nhận đăng ký khi chiến dịch đã công bố.
        jdbc.update("UPDATE campaigns SET status = 'PUBLISHED' WHERE id = ?", CAMPAIGN_ID);

        // Giả lập 1 đăng ký CONFIRMED
        UUID regId = UUID.randomUUID();
        jdbc.update("""
            INSERT INTO registrations (id, shift_id, user_id, campaign_id, status)
            VALUES (?, ?, ?, ?, 'CONFIRMED')
        """, regId, shiftId, USER, CAMPAIGN_ID);

        String cancelBody = """
            {
              "reason": "Điều kiện thời tiết mưa to không thể thi công"
            }
        """;

        mvc.perform(post("/api/v1/coordinator/shifts/" + shiftId + "/cancel")
                .header("Authorization", "Bearer " + token(ADMIN))
                .contentType(MediaType.APPLICATION_JSON)
                .content(cancelBody))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("CANCELLED"))
            .andExpect(jsonPath("$.data.affectedRegistrations").value(1));

        // Kiểm tra database: registration phải chuyển sang CANCELLED
        String regStatus = jdbc.queryForObject("SELECT status FROM registrations WHERE id = ?", String.class, regId);
        org.junit.jupiter.api.Assertions.assertEquals("CANCELLED", regStatus);
        // L-13: trạng thái ca phải được lưu thật, không chỉ trả về trong phản hồi.
        String shiftStatus = jdbc.queryForObject("SELECT status FROM shifts WHERE id = ?", String.class, shiftId);
        org.junit.jupiter.api.Assertions.assertEquals("CANCELLED", shiftStatus);
        Integer auditRows = jdbc.queryForObject(
            "SELECT count(*) FROM audit_logs WHERE action = 'CANCEL_SHIFT' AND target_type = 'shifts' AND target_id = ?",
            Integer.class, shiftId);
        org.junit.jupiter.api.Assertions.assertEquals(1, auditRows);
    }
}
