package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.service.AttendanceService;
import vn.edu.uit.se358.summercampaign.service.AttendanceService.AttendanceItemDto;
import vn.edu.uit.se358.summercampaign.service.AttendanceService.AttendanceSheetDto;
import vn.edu.uit.se358.summercampaign.service.AttendanceService.MarkCommand;
import vn.edu.uit.se358.summercampaign.service.AttendanceService.ReopenCommand;
import vn.edu.uit.se358.summercampaign.service.AttendanceService.ShiftAttendanceResultDto;

import java.util.UUID;

/** F06 · HM9: bảng điểm danh theo ca, đánh dấu lạc quan, chốt ca và mở lại có lý do. */
@RestController
@RequestMapping("/api/v1")
public class AttendanceController {
    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    public record MarkRequest(String status, Integer expectedVersion, String reason) {}

    public record CloseRequest() {}

    public record ReopenRequest(String reason) {}

    @GetMapping("/shifts/{id}/attendance")
    public AttendanceSheetDto getShiftAttendance(@PathVariable UUID id) {
        return attendanceService.getSheet(id);
    }

    @PutMapping("/registrations/{id}/attendance")
    public AttendanceItemDto updateAttendance(
        @PathVariable UUID id,
        @RequestBody(required = false) MarkRequest body,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        MarkCommand command = body == null ? null : new MarkCommand(body.status(), body.expectedVersion(), body.reason());
        return attendanceService.markAttendance(id, command, idempotencyKey);
    }

    @PostMapping("/shifts/{id}/attendance/close")
    public ShiftAttendanceResultDto closeAttendance(
        @PathVariable UUID id,
        @RequestBody(required = false) CloseRequest body,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        return attendanceService.closeAttendance(id, idempotencyKey);
    }

    @PostMapping("/shifts/{id}/attendance/reopen")
    public ShiftAttendanceResultDto reopenAttendance(
        @PathVariable UUID id,
        @RequestBody(required = false) ReopenRequest body,
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey
    ) {
        ReopenCommand command = body == null ? null : new ReopenCommand(body.reason());
        return attendanceService.reopenAttendance(id, command, idempotencyKey);
    }
}
