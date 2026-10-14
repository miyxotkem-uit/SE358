package vn.edu.uit.se358.summercampaign.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.repository.CampaignRepository;
import vn.edu.uit.se358.summercampaign.repository.ParticipationRepository;
import vn.edu.uit.se358.summercampaign.repository.ProfileRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ParticipationService {
    private final ProfileRepository profileRepo;
    private final CampaignRepository campaignRepo;
    private final ParticipationRepository participationRepo;

    public ParticipationService(ProfileRepository profileRepo, 
                                CampaignRepository campaignRepo, 
                                ParticipationRepository participationRepo) {
        this.profileRepo = profileRepo;
        this.campaignRepo = campaignRepo;
        this.participationRepo = participationRepo;
    }

    public List<ParticipationRepository.RegistrationView> getMyRegistrations(UUID userId) {
        return participationRepo.findMyRegistrations(userId);
    }

    /**
     * F04 - Đăng ký ca với Pessimistic Lock & Kiểm tra sức chứa, trùng lịch
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public UUID registerShift(UUID userId, UUID shiftId) {
        // 1. Khóa Profile người dùng
        profileRepo.findByIdForUpdate(userId)
            .orElseThrow(() -> new BusinessException("PROFILE_INACTIVE", "Hồ sơ không tồn tại hoặc bị khóa.", HttpStatus.FORBIDDEN));

        // 2. Khóa Shift
        CampaignRepository.ShiftDetail shift = campaignRepo.findShiftByIdForUpdate(shiftId)
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Ca tình nguyện không tồn tại.", HttpStatus.NOT_FOUND));

        OffsetDateTime now = OffsetDateTime.now();

        // 3. Kiểm tra hạn đăng ký
        if (now.isBefore(shift.registrationOpenAt()) || now.isAfter(shift.registrationCloseAt())) {
            throw new BusinessException("REGISTRATION_NOT_OPEN", "Ca hiện không trong thời gian mở đăng ký.", HttpStatus.CONFLICT);
        }

        // 4. Kiểm tra sức chứa (Capacity)
        if (shift.remainingSlots() <= 0) {
            throw new BusinessException("FULL", "Ca đã đủ số lượng tình nguyện viên.", HttpStatus.CONFLICT);
        }

        // 5. Kiểm tra trùng lịch (Schedule Conflict)
        if (participationRepo.hasScheduleConflict(userId, shift.startTime(), shift.endTime(), null)) {
            throw new BusinessException("SCHEDULE_CONFLICT", "Bạn đã có lịch đăng ký trùng với thời gian ca này.", HttpStatus.CONFLICT);
        }

        UUID regId = UUID.randomUUID();
        participationRepo.insertRegistrationAndAttendance(regId, shiftId, shift.campaignId(), userId);
        return regId;
    }

    /**
     * F05 - Hủy đăng ký ca theo hạn
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void cancelRegistration(UUID userId, UUID registrationId, String reason) {
        // Kiểm tra hạn tự hủy
        List<ParticipationRepository.RegistrationView> myRegs = participationRepo.findMyRegistrations(userId);
        ParticipationRepository.RegistrationView reg = myRegs.stream()
            .filter(r -> r.id().equals(registrationId))
            .findFirst()
            .orElseThrow(() -> new BusinessException("NOT_FOUND", "Không tìm thấy đăng ký của bạn.", HttpStatus.NOT_FOUND));

        if (!"CONFIRMED".equals(reg.status())) {
            throw new BusinessException("REGISTRATION_NOT_ACTIVE", "Đăng ký này không ở trạng thái hiệu lực.", HttpStatus.CONFLICT);
        }

        if (OffsetDateTime.now().isAfter(reg.transferCancelDeadline())) {
            throw new BusinessException("DEADLINE_PASSED", "Đã quá hạn tự hủy ca. Vui lòng liên hệ điều phối viên.", HttpStatus.CONFLICT);
        }

        participationRepo.cancelRegistration(registrationId, reason);
    }
}
