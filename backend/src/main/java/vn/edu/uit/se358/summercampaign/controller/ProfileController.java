package vn.edu.uit.se358.summercampaign.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.repository.ProfileRepository;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/me")
public class ProfileController {
    private final ProfileRepository profileRepo;

    public ProfileController(ProfileRepository profileRepo) {
        this.profileRepo = profileRepo;
    }

    public record OnboardingRequest(
        UUID id,
        String email,
        String fullName,
        String phone
    ) {}

    /**
     * F01 - Lấy thông tin hồ sơ và vai trò hiện tại
     */
    @GetMapping
    public ResponseEntity<?> getMyProfile(@RequestHeader(value = "X-User-Id", defaultValue = "a0000000-0000-0000-0000-000000000003") String userIdStr) {
        UUID userId = UUID.fromString(userIdStr);
        return profileRepo.findById(userId)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * F01 - Đồng bộ Profile sau khi đăng nhập Supabase Auth
     */
    @PostMapping("/onboarding")
    public ResponseEntity<?> onboarding(@RequestBody OnboardingRequest req) {
        profileRepo.upsertOnboarding(req.id(), req.email(), req.fullName(), req.phone());
        return ResponseEntity.ok(profileRepo.findById(req.id()).orElseThrow());
    }
}
