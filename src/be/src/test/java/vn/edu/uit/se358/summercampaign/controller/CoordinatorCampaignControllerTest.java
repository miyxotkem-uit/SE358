package vn.edu.uit.se358.summercampaign.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.exception.GlobalExceptionHandler;
import vn.edu.uit.se358.summercampaign.repository.CoordinatorCampaignRepository;
import vn.edu.uit.se358.summercampaign.repository.CoordinatorCampaignRepository.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class CoordinatorCampaignControllerTest {

    private MockMvc mockMvc;

    @Mock
    private CoordinatorCampaignRepository repo;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private CoordinatorCampaignController controller;

    private final UUID actorId = UUID.fromString("a0000000-0000-0000-0000-000000000001");
    private final UUID campaignId = UUID.fromString("c0000000-0000-0000-0000-000000000001");

    @BeforeEach
    void setUp() {
        controller = new CoordinatorCampaignController(repo, objectMapper);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
            .setControllerAdvice(new GlobalExceptionHandler())
            .build();
    }

    @Test
    @DisplayName("GET /api/v1/coordinator/campaigns - trả về danh sách chiến dịch phân trang")
    void listCampaigns_Success() throws Exception {
        ManagedCampaignDto item = new ManagedCampaignDto(
            campaignId.toString(),
            "MHX-2026",
            "Mùa Hè Xanh 2026",
            "Mô tả chiến dịch",
            "Bến Tre",
            "2026-07-01",
            "2026-07-31",
            "PUBLISHED",
            1,
            2,
            5,
            true,
            new ScheduleEdit(true, null, null)
        );

        when(repo.listCampaigns(eq(actorId), anyString(), eq("ALL"), eq(1), eq(10)))
            .thenReturn(new PageResult<>(List.of(item), 1, 10, 1));

        mockMvc.perform(get("/api/v1/coordinator/campaigns")
                .header("X-User-Id", actorId.toString())
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.page").value(1))
            .andExpect(jsonPath("$.totalItems").value(1))
            .andExpect(jsonPath("$.items[0].code").value("MHX-2026"))
            .andExpect(jsonPath("$.items[0].canEdit").value(true));
    }

    @Test
    @DisplayName("POST /api/v1/coordinator/campaigns - tạo mới thành công trả về confirmed outcome")
    void createCampaign_Success() throws Exception {
        CoordinatorCampaignController.CampaignDraftInput draft = new CoordinatorCampaignController.CampaignDraftInput(
            "CD-NEW",
            "Chiến dịch mới 2026",
            "Mô tả",
            "TP.HCM",
            "2026-08-01",
            "2026-08-15"
        );
        CoordinatorCampaignController.SaveCampaignRequest request = new CoordinatorCampaignController.SaveCampaignRequest(
            null, null, draft
        );

        ManagedCampaignDto created = new ManagedCampaignDto(
            campaignId.toString(),
            "CD-NEW",
            "Chiến dịch mới 2026",
            "Mô tả",
            "TP.HCM",
            "2026-08-01",
            "2026-08-15",
            "DRAFT",
            1,
            0,
            0,
            true,
            new ScheduleEdit(true, null, null)
        );

        when(repo.findRequestRecord(any(), any())).thenReturn(Optional.empty());
        when(repo.createCampaign(eq(actorId), eq("CD-NEW"), eq("Chiến dịch mới 2026"), any(), eq("TP.HCM"), any(LocalDate.class), any(LocalDate.class)))
            .thenReturn(created);

        mockMvc.perform(post("/api/v1/coordinator/campaigns")
                .header("X-User-Id", actorId.toString())
                .header("Idempotency-Key", "idemp-key-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("confirmed"))
            .andExpect(jsonPath("$.snapshot.code").value("CD-NEW"))
            .andExpect(jsonPath("$.snapshot.version").value(1));

        verify(repo).saveRequestRecord(eq(actorId), eq("idemp-key-123"), eq("CREATE_CAMPAIGN"), eq(campaignId), anyString(), eq(200), anyString());
    }

    @Test
    @DisplayName("POST /api/v1/coordinator/campaigns - từ chối khi thiếu trường bắt buộc")
    void createCampaign_ValidationError() throws Exception {
        CoordinatorCampaignController.CampaignDraftInput draft = new CoordinatorCampaignController.CampaignDraftInput(
            "", // rỗng code
            "Tên",
            null,
            "Địa điểm",
            "2026-08-01",
            "2026-08-15"
        );
        CoordinatorCampaignController.SaveCampaignRequest request = new CoordinatorCampaignController.SaveCampaignRequest(
            null, null, draft
        );

        mockMvc.perform(post("/api/v1/coordinator/campaigns")
                .header("X-User-Id", actorId.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("VALIDATION"));
    }

    @Test
    @DisplayName("PUT /api/v1/coordinator/campaigns/{id} - trả về STALE_VERSION (409) khi version xung đột")
    void updateCampaign_StaleVersionError() throws Exception {
        CoordinatorCampaignController.CampaignDraftInput draft = new CoordinatorCampaignController.CampaignDraftInput(
            "MHX-2026",
            "Mùa Hè Xanh",
            null,
            "Bến Tre",
            "2026-07-01",
            "2026-07-31"
        );
        CoordinatorCampaignController.SaveCampaignRequest request = new CoordinatorCampaignController.SaveCampaignRequest(
            campaignId.toString(), 1, draft
        );

        when(repo.updateCampaign(any(), eq(campaignId), eq(1), any(), any(), any(), any(), any(), any()))
            .thenThrow(new BusinessException("STALE_VERSION", "Chiến dịch đã được cập nhật ở nơi khác.", HttpStatus.CONFLICT));

        mockMvc.perform(put("/api/v1/coordinator/campaigns/" + campaignId)
                .header("X-User-Id", actorId.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.error").value("STALE_VERSION"));
    }

    @Test
    @DisplayName("GET /api/v1/coordinator/requests/{key} - tra cứu Idempotency thành công")
    void checkIdempotency_Success() throws Exception {
        String cachedJson = """
            {
                "status": "confirmed",
                "snapshot": {"id": "c0000000-0000-0000-0000-000000000001", "code": "CD-SAVED"}
            }
        """;
        when(repo.findRequestRecord(eq(actorId), eq("test-key-abc"))).thenReturn(Optional.of(cachedJson));

        mockMvc.perform(get("/api/v1/coordinator/requests/test-key-abc")
                .header("X-User-Id", actorId.toString()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("confirmed"))
            .andExpect(jsonPath("$.snapshot.code").value("CD-SAVED"));
    }
}
