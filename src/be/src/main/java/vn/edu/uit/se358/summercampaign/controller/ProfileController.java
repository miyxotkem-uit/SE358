package vn.edu.uit.se358.summercampaign.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.security.AccessService;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/me")
public class ProfileController {
    private final AccessService access; private final JdbcTemplate jdbc;
    public ProfileController(AccessService access,JdbcTemplate jdbc) { this.access=access; this.jdbc=jdbc; }
    public record ProfileRequest(@NotBlank @Size(max=150) String fullName,@Pattern(regexp="^$|^[+0-9 ()-]{8,20}$") String phone) {}
    public record OnboardingRequest(@NotBlank @Size(max=150) String displayName) {}
    @GetMapping public Map<String,Object> me() { return access.current().profile(); }
    @PostMapping("/onboarding") public Map<String,Object> onboard(@Valid @RequestBody OnboardingRequest req) {
        // Auth's database trigger owns identity creation; never accept id/email/role from the client.
        var profile=access.current();
        jdbc.update("UPDATE profiles SET full_name=? WHERE id=?",req.displayName().strip(),profile.id());
        return access.current().profile();
    }
    @PutMapping public Map<String,Object> update(@Valid @RequestBody ProfileRequest req) {
        var profile=access.current();
        jdbc.update("UPDATE profiles SET full_name=?,phone=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",req.fullName().strip(),req.phone(),profile.id());
        return access.current().profile();
    }
}
