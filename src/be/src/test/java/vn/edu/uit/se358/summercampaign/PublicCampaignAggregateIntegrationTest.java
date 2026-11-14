package vn.edu.uit.se358.summercampaign;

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
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Số liệu và trạng thái chiến dịch công khai (#32: L-07, L-08) trên PostgreSQL nhúng dùng một lần.
 * Mỗi ca chạy trong giao dịch và được hoàn tác.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class PublicCampaignAggregateIntegrationTest {

    static final UUID ADMIN = Hm1IntegrationTest.ADMIN;
    static final UUID USER = Hm1IntegrationTest.USER;
    static final UUID COORD = Hm2IntegrationTest.COORD;
    static final UUID CAMPAIGN = UUID.fromString("c0000000-0000-0000-0000-0000000000a1");
    static final UUID SHIFT_A = UUID.fromString("f0000000-0000-0000-0000-0000000000a1");
    static final UUID SHIFT_B = UUID.fromString("f0000000-0000-0000-0000-0000000000a2");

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
        jdbc.update("""
            INSERT INTO campaigns (id, code, title, location, start_date, end_date, status, created_by, version)
            VALUES (?, 'KTL08', 'Chiến dịch kiểm thử số liệu', 'Bến Tre', '2028-07-01', '2028-07-31', 'DRAFT', ?, 0)
        """, CAMPAIGN, ADMIN);
    }

    private void shift(UUID id, int capacity, String closeAt) {
        jdbc.update("""
            INSERT INTO shifts (id, campaign_id, name, location, start_time, end_time,
                                registration_open_at, registration_close_at, transfer_cancel_deadline,
                                capacity, status, version)
            VALUES (?, ?, 'Ca kiểm thử', 'Bến Tre', '2028-07-10T07:00:00+07:00', '2028-07-10T11:00:00+07:00',
                    '2026-01-01T00:00:00+07:00', ?::timestamptz, ?::timestamptz, ?, 'SCHEDULED', 0)
        """, id, CAMPAIGN, closeAt, closeAt, capacity);
    }

    private void publish() {
        jdbc.update("UPDATE campaigns SET status = 'PUBLISHED' WHERE id = ?", CAMPAIGN);
    }

    @Test
    @DisplayName("L-08: ca có nhiều đăng ký không làm sức chứa chiến dịch bị cộng trùng")
    void capacityIsNotMultipliedByRegistrations() throws Exception {
        shift(SHIFT_A, 10, "2028-07-09T18:00:00+07:00");
        shift(SHIFT_B, 5, "2028-07-09T18:00:00+07:00");
        publish();
        // Cần hồ sơ thứ hai (COORD) chỉ có trong schema Supabase (-Dtest.supabaseSchema=true).
        Assumptions.assumeTrue(Boolean.getBoolean("test.supabaseSchema"), "cần -Dtest.supabaseSchema=true");
        // Hai tình nguyện viên đăng ký cùng ca A (giao dịch hoàn tác sau ca kiểm thử).
        jdbc.update("UPDATE profiles SET role = 'VOLUNTEER', status = 'ACTIVE' WHERE id IN (?, ?)", USER, COORD);
        for (UUID person : new UUID[] {USER, COORD}) {
            jdbc.update("INSERT INTO registrations (id, shift_id, user_id, campaign_id, status) VALUES (?, ?, ?, ?, 'CONFIRMED')",
                UUID.randomUUID(), SHIFT_A, person, CAMPAIGN);
        }

        mvc.perform(get("/api/v1/public/campaigns").param("q", "KTL08"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items.length()").value(1))
            .andExpect(jsonPath("$.items[0].totalCapacity").value(15))
            .andExpect(jsonPath("$.items[0].confirmedRegistrations").value(2))
            .andExpect(jsonPath("$.items[0].remainingSlots").value(13));

        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.campaign.totalCapacity").value(15))
            .andExpect(jsonPath("$.campaign.confirmedRegistrations").value(2))
            .andExpect(jsonPath("$.campaign.remainingSlots").value(13));
    }

    @Test
    @DisplayName("L-07: chiến dịch không còn ca nhận đăng ký không hiện \"Đang nhận\" (OPEN)")
    void campaignWithoutReceivingShiftsIsClosed() throws Exception {
        // Hạn nhận đăng ký đã qua, ca chưa diễn ra.
        shift(SHIFT_A, 10, "2026-06-01T00:00:00+07:00");
        publish();

        mvc.perform(get("/api/v1/public/campaigns").param("q", "KTL08"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items[0].status").value("CLOSED"));
        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.campaign.status").value("CLOSED"));
    }

    @Test
    @DisplayName("L-07: chiến dịch còn ca nhận đăng ký vẫn là OPEN")
    void campaignWithReceivingShiftIsOpen() throws Exception {
        shift(SHIFT_A, 10, "2028-07-09T18:00:00+07:00");
        publish();

        mvc.perform(get("/api/v1/public/campaigns").param("q", "KTL08"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items[0].status").value("OPEN"));
        mvc.perform(get("/api/v1/public/campaigns/" + CAMPAIGN))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.campaign.status").value("OPEN"));
    }
}
