package vn.edu.uit.se358.summercampaign.security;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;

@Service
public class AccessService {
    private final AccountRepository accounts;
    public AccessService(AccountRepository accounts) { this.accounts=accounts; }
    public UUID userId() {
        var auth=SecurityContextHolder.getContext().getAuthentication();
        if(auth==null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName()))
            throw new BusinessException("UNAUTHENTICATED","Vui lòng đăng nhập.",HttpStatus.UNAUTHORIZED);
        return UUID.fromString(auth.getName());
    }
    public AccountRepository.Account current() {
        var profile=accounts.byId(userId()).orElseThrow(()->new BusinessException(
            "PROFILE_NOT_FOUND","Chưa có hồ sơ liên kết với Supabase Auth. Kiểm tra trigger đồng bộ hồ sơ.",HttpStatus.NOT_FOUND));
        if(!"ACTIVE".equals(profile.status()))
            throw new BusinessException("ACCOUNT_INACTIVE","Tài khoản đã bị tạm khóa.",HttpStatus.FORBIDDEN);
        return profile;
    }
}
