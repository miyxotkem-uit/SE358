package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.repository.ReportRepository;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/campaigns")
public class ReportController {
    private final ReportRepository reportRepo;

    public ReportController(ReportRepository reportRepo) {
        this.reportRepo = reportRepo;
    }

    /**
     * F07 - Xem chỉ số báo cáo tổng hợp nội bộ của chiến dịch
     */
    @GetMapping("/{id}/report")
    public ResponseEntity<?> getCampaignReport(@PathVariable UUID id) {
        return ResponseEntity.ok(reportRepo.calculateMetrics(id));
    }
}
