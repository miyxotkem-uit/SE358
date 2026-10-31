package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.repository.CampaignRepository;
import vn.edu.uit.se358.summercampaign.repository.ReportRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public/campaigns")
public class PublicCampaignController {
    private final CampaignRepository campaignRepo;
    private final ReportRepository reportRepo;

    public PublicCampaignController(CampaignRepository campaignRepo, ReportRepository reportRepo) {
        this.campaignRepo = campaignRepo;
        this.reportRepo = reportRepo;
    }

    /**
     * F03 - Tra cứu danh sách chiến dịch công khai kèm bộ lọc
     */
    @GetMapping
    public ResponseEntity<List<CampaignRepository.CampaignSummary>> getPublicCampaigns(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(required = false) Boolean hasSlots
    ) {
        return ResponseEntity.ok(campaignRepo.findPublicCampaigns(fromDate, toDate, hasSlots));
    }

    /**
     * F03 - Chi tiết các ca tình nguyện của chiến dịch
     */
    @GetMapping("/{id}")
    public ResponseEntity<List<CampaignRepository.ShiftDetail>> getCampaignShifts(@PathVariable UUID id) {
        return ResponseEntity.ok(campaignRepo.findShiftsByCampaign(id));
    }

    /**
     * F07 - Xem báo cáo tổng kết đã công bố (không cần đăng nhập, không lộ thông tin cá nhân)
     */
    @GetMapping("/{id}/reports")
    public ResponseEntity<?> getPublicReport(@PathVariable UUID id) {
        return reportRepo.findPublishedReport(id)
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.ok(reportRepo.calculateMetrics(id)));
    }
}
