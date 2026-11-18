package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.service.ReportService;
import vn.edu.uit.se358.summercampaign.service.ReportService.CurrentReportDto;
import vn.edu.uit.se358.summercampaign.service.ReportService.SnapshotDto;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/** F07 · HM10: mọi endpoint kiểm quyền theo chiến dịch trong ReportService (AccessService). */
@RestController
@RequestMapping("/api/v1")
public class ReportController {
    private final ReportService reports;

    public ReportController(ReportService reports) {
        this.reports = reports;
    }

    public record PublishRequest(Integer expectedVersion) {}
    public record WithdrawRequest(String reason, Integer expectedVersion) {}

    /** Năm chỉ số hiện hành, tính bằng SQL từ dữ liệu gốc. */
    @GetMapping("/campaigns/{id}/report")
    public CurrentReportDto current(@PathVariable UUID id) {
        return reports.current(id);
    }

    @GetMapping("/campaigns/{id}/report-snapshots")
    public List<SnapshotDto> list(@PathVariable UUID id) {
        return reports.list(id);
    }

    /** Tạo DRAFT; body phải rỗng vì payload do server tổng hợp. */
    @PostMapping("/campaigns/{id}/report-snapshots")
    public SnapshotDto create(@PathVariable UUID id,
                              @RequestBody(required = false) Map<String, Object> body,
                              @RequestHeader("Idempotency-Key") String key) {
        return reports.createDraft(id, body, key);
    }

    @PostMapping("/report-snapshots/{id}/publish")
    public SnapshotDto publish(@PathVariable UUID id,
                               @RequestBody PublishRequest body,
                               @RequestHeader("Idempotency-Key") String key) {
        return reports.publish(id, body.expectedVersion(), key);
    }

    @PostMapping("/report-snapshots/{id}/withdraw")
    public SnapshotDto withdraw(@PathVariable UUID id,
                                @RequestBody WithdrawRequest body,
                                @RequestHeader("Idempotency-Key") String key) {
        return reports.withdraw(id, body.reason(), body.expectedVersion(), key);
    }
}
