package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.repository.AttendanceRepository;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class AttendanceController {
    private final AttendanceRepository attendanceRepo;

    public AttendanceController(AttendanceRepository attendanceRepo) {
        this.attendanceRepo = attendanceRepo;
    }

    /**
     * F06 - Xem danh sách điểm danh theo ca
     */
    @GetMapping("/shifts/{id}/attendance")
    public ResponseEntity<?> getShiftAttendance(@PathVariable UUID id) {
        return ResponseEntity.ok(attendanceRepo.findAttendanceByShift(id));
    }

    /**
     * F06 - Ghi có mặt / vắng (PRESENT / ABSENT)
     */
    @PutMapping("/registrations/{id}/attendance")
    public ResponseEntity<?> updateAttendance(
        @PathVariable UUID id,
        @RequestBody Map<String, Object> body
    ) {
        String status = (String) body.getOrDefault("status", "PRESENT");
        String reason = (String) body.get("reason");
        int version = (int) body.getOrDefault("expectedVersion", 0);

        attendanceRepo.updateAttendance(id, status, reason, version);
        return ResponseEntity.ok(Map.of("message", "Cập nhật điểm danh thành công"));
    }

    /**
     * F06 - Chốt điểm danh ca
     */
    @PostMapping("/shifts/{id}/attendance/close")
    public ResponseEntity<?> closeAttendance(@PathVariable UUID id) {
        attendanceRepo.closeShiftAttendance(id);
        return ResponseEntity.ok(Map.of("message", "Đã chốt điểm danh ca"));
    }

    /**
     * F06 - Mở lại điểm danh ca
     */
    @PostMapping("/shifts/{id}/attendance/reopen")
    public ResponseEntity<?> reopenAttendance(@PathVariable UUID id) {
        attendanceRepo.reopenShiftAttendance(id);
        return ResponseEntity.ok(Map.of("message", "Đã mở lại điểm danh"));
    }
}
