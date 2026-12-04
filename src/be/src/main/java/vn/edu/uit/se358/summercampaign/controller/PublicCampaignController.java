package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.repository.CampaignRepository;
import vn.edu.uit.se358.summercampaign.repository.CoordinatorCampaignRepository;
import vn.edu.uit.se358.summercampaign.service.ReportService;
import vn.edu.uit.se358.summercampaign.security.AccessService;
import vn.edu.uit.se358.summercampaign.service.ParticipationService;

import java.time.Duration;
import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public/campaigns")
public class PublicCampaignController {
    private final CampaignRepository campaignRepo;
    private final ReportService reportService;
    private final ParticipationService participationService;
    private final AccessService accessService;
    private final CoordinatorCampaignRepository imageRepo;

    public PublicCampaignController(
        CampaignRepository campaignRepo,
        ReportService reportService,
        ParticipationService participationService,
        AccessService accessService,
        CoordinatorCampaignRepository imageRepo
    ) {
        this.imageRepo = imageRepo;
        this.campaignRepo = campaignRepo;
        this.reportService = reportService;
        this.participationService = participationService;
        this.accessService = accessService;
    }

    /**
     * F03 / HM5 / AC01, AC04, AC05: Tra cứu danh sách chiến dịch công khai kèm bộ lọc và phân trang.
     * Kiểm tra chặt chẽ tham số đầu vào; từ chối nếu sai khoảng ngày hoặc phân trang âm.
     */
    @GetMapping
    public ResponseEntity<CampaignRepository.PageResponse<CampaignRepository.CampaignSummary>> getPublicCampaigns(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(required = false) Boolean hasSlots,
        @RequestParam(required = false, defaultValue = "start-asc") String sort,
        @RequestParam(required = false, defaultValue = "1") Integer page,
        @RequestParam(required = false, defaultValue = "10") Integer size
    ) {
        // AC05: Validate khoảng ngày
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BusinessException(
                "VALIDATION_ERROR",
                "Khoảng ngày tìm kiếm chưa hợp lệ: fromDate (" + fromDate + ") không được sau toDate (" + toDate + ").",
                HttpStatus.BAD_REQUEST
            );
        }

        // AC05: Validate phân trang
        int safePage = page != null ? page : 1;
        if (safePage < 1) {
            throw new BusinessException(
                "VALIDATION_ERROR",
                "Số trang (page) phải lớn hơn hoặc bằng 1.",
                HttpStatus.BAD_REQUEST
            );
        }

        int safeSize = size != null ? size : 10;
        if (safeSize < 1 || safeSize > 100) {
            throw new BusinessException(
                "VALIDATION_ERROR",
                "Kích thước trang (size) phải nằm trong khoảng từ 1 đến 100.",
                HttpStatus.BAD_REQUEST
            );
        }

        return ResponseEntity.ok(campaignRepo.findPublicCampaignsPaged(
            q, fromDate, toDate, hasSlots, sort, safePage, safeSize
        ));
    }

    /**
     * F03 / HM5 / AC02, AC03: Chi tiết chiến dịch và các ca tình nguyện.
     * Chặn chiến dịch DRAFT hoặc ID không tồn tại -> trả về 404 NOT_FOUND.
     */
    @GetMapping("/{id}")
    public ResponseEntity<CampaignRepository.CampaignPublicDetail> getCampaignDetail(@PathVariable UUID id) {
        return campaignRepo.findPublicCampaignDetailForDisplay(id)
            .map(ResponseEntity::ok)
            .orElseThrow(() -> new BusinessException(
                "NOT_FOUND",
                "Chiến dịch không tồn tại hoặc chưa được công khai.",
                HttpStatus.NOT_FOUND
            ));
    }

    /** HM12 AC02: ảnh chiến dịch công khai; chiến dịch nháp hoặc chưa có ảnh trả 404. */
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> getCampaignImage(@PathVariable UUID id) {
        CoordinatorCampaignRepository.StoredImage image = imageRepo.findImage(id, true)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Chiến dịch chưa có ảnh công khai.", HttpStatus.NOT_FOUND));
        // URL do client gắn ?v=<updatedAt>, nên đổi ảnh là đổi URL; vẫn để thời hạn ngắn cho chắc.
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(image.contentType()))
            .cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePublic())
            .header("X-Content-Type-Options", "nosniff")
            .body(image.data());
    }

    /**
     * F07 / HM10 AC06: chỉ trả snapshot PUBLISHED (không DRAFT/WITHDRAWN, không tính số liệu trực tiếp),
     * không cần đăng nhập và chỉ có trường tổng hợp. Chưa có bản công bố ⇒ 404.
     */
    @GetMapping("/{id}/reports")
    public ReportService.PublicReportDto getPublicReport(@PathVariable UUID id) {
        return reportService.published(id);
    }

    /**
     * F04 / HM6 / AC01, AC06: Snapshot ca phục vụ màn hình đăng ký tình nguyện viên.
     */
    @GetMapping("/{campaignId}/shifts/{shiftId}/registration")
    public ResponseEntity<?> getShiftRegistration(
        @PathVariable UUID campaignId,
        @PathVariable UUID shiftId,
        @RequestHeader(value = "X-User-Id", required = false) String headerUserId
    ) {
        UUID userId = accessService.optionalUserId().orElse(null);
        if (userId == null && headerUserId != null && !headerUserId.isBlank()) {
            try {
                userId = UUID.fromString(headerUserId);
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok(participationService.getShiftRegistrationView(campaignId, shiftId, userId));
    }
}
