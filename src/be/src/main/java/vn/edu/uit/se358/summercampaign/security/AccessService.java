package vn.edu.uit.se358.summercampaign.security;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.JdbcTemplate;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;

@Service
public class AccessService {
    private final AccountRepository accounts;
    private final JdbcTemplate jdbc;
    public AccessService(AccountRepository accounts, JdbcTemplate jdbc) { this.accounts=accounts; this.jdbc=jdbc; }
    public UUID userId() {
        var auth=SecurityContextHolder.getContext().getAuthentication();
        if(auth==null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName()))
            throw new BusinessException("UNAUTHENTICATED","Vui lòng đăng nhập.",HttpStatus.UNAUTHORIZED);
        return UUID.fromString(auth.getName());
    }
    public java.util.Optional<UUID> optionalUserId() {
        var auth=SecurityContextHolder.getContext().getAuthentication();
        if(auth==null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName()))
            return java.util.Optional.empty();
        try {
            return java.util.Optional.of(UUID.fromString(auth.getName()));
        } catch (Exception e) {
            return java.util.Optional.empty();
        }
    }
    public AccountRepository.Account current() {
        var profile=accounts.byId(userId()).orElseThrow(()->new BusinessException(
            "PROFILE_NOT_FOUND","Chưa có hồ sơ liên kết với Supabase Auth. Kiểm tra trigger đồng bộ hồ sơ.",HttpStatus.NOT_FOUND));
        if(!"ACTIVE".equals(profile.status()))
            throw new BusinessException("ACCOUNT_INACTIVE","Tài khoản đã bị tạm khóa.",HttpStatus.FORBIDDEN);
        return profile;
    }
    public AccountRepository.Account primary() {
        var account=current();
        if(!"PRIMARY_COORDINATOR".equals(account.role())) denied();
        return account;
    }
    public void campaign(UUID campaignId) {
        var account=current();
        if("PRIMARY_COORDINATOR".equals(account.role())) return;
        if(!"COORDINATOR".equals(account.role()) || jdbc.queryForObject(
            "SELECT count(*) FROM coordinator_assignments WHERE coordinator_id=? AND campaign_id=?",
            Integer.class,account.id(),campaignId)==0) denied();
    }
    private void denied() { throw new BusinessException("FORBIDDEN","Bạn không có quyền thực hiện thao tác này.",HttpStatus.FORBIDDEN); }
}
