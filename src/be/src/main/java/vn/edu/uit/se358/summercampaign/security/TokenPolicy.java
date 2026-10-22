package vn.edu.uit.se358.summercampaign.security;

import java.util.UUID;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.Jwt;

/** Accept user access tokens, never anonymous/service tokens or arbitrary subject strings. */
public final class TokenPolicy implements OAuth2TokenValidator<Jwt> {
    @Override public OAuth2TokenValidatorResult validate(Jwt jwt) {
        boolean valid;
        try { valid=jwt.getAudience()!=null && jwt.getAudience().contains("authenticated")
            && "authenticated".equals(jwt.getClaimAsString("role")) && jwt.getExpiresAt()!=null
            && UUID.fromString(jwt.getSubject()).toString().equalsIgnoreCase(jwt.getSubject()); }
        catch(RuntimeException ex) { valid=false; }
        return valid ? OAuth2TokenValidatorResult.success() : OAuth2TokenValidatorResult.failure(
            new OAuth2Error("invalid_token","Expected a Supabase authenticated user token.",null));
    }
}
