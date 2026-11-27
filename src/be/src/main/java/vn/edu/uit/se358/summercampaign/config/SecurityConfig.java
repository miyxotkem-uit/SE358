package vn.edu.uit.se358.summercampaign.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.Arrays;
import java.util.Map;
import java.nio.charset.StandardCharsets;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import vn.edu.uit.se358.summercampaign.security.TokenPolicy;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,ObjectMapper mapper,
        @org.springframework.beans.factory.annotation.Qualifier("corsConfigurationSource") CorsConfigurationSource corsSource) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsSource))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/api/v1/public/**").permitAll()
                .requestMatchers("/error").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/me").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/v1/me").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/v1/me/onboarding").authenticated()
                .requestMatchers("/api/v1/coordinator/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/v1/registrations").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/registrations/operations/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/me/registrations").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/v1/registrations/*/cancel", "/api/v1/registrations/*/transfer").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/v1/shifts/*/registrations").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/campaigns/*/report", "/api/v1/campaigns/*/report-snapshots").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/v1/campaigns/*/report-snapshots",
                    "/api/v1/report-snapshots/*/publish", "/api/v1/report-snapshots/*/withdraw").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/shifts/*/attendance").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/v1/shifts/*/attendance/close", "/api/v1/shifts/*/attendance/reopen").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/v1/registrations/*/attendance").authenticated()
                .anyRequest().denyAll()
            )
            .oauth2ResourceServer(oauth -> oauth.jwt(jwt -> {}).authenticationEntryPoint((request,response,ex)-> {
                response.setStatus(401); response.setContentType("application/json;charset=UTF-8");
                mapper.writeValue(response.getWriter(),Map.of("error","UNAUTHENTICATED","message","Phiên đăng nhập không hợp lệ hoặc đã hết hạn."));
            }))
            .exceptionHandling(errors->errors.authenticationEntryPoint((request,response,ex)-> {
                response.setStatus(401); response.setContentType("application/json;charset=UTF-8");
                mapper.writeValue(response.getWriter(),Map.of("error","UNAUTHENTICATED","message","Vui lòng đăng nhập."));
            }));

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.allowed-origins}") String origins) {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).toList());
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Idempotency-Key", "Location"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public JwtDecoder jwtDecoder(@Value("${app.auth.issuer}") String issuer,
        @Value("${app.auth.jwks-uri}") String jwks,
        @Value("${app.auth.legacy-jwt-secret:}") String legacySecret) {
        NimbusJwtDecoder decoder;
        if(!legacySecret.isBlank()) {
            decoder=NimbusJwtDecoder.withSecretKey(new SecretKeySpec(legacySecret.getBytes(StandardCharsets.UTF_8),"HmacSHA256"))
                .macAlgorithm(MacAlgorithm.HS256).build();
        } else {
            decoder=NimbusJwtDecoder.withJwkSetUri(jwks).jwsAlgorithms(algorithms->{
                algorithms.clear(); algorithms.add(SignatureAlgorithm.ES256); algorithms.add(SignatureAlgorithm.RS256);
            }).build();
        }
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer(issuer),new TokenPolicy()));
        return decoder;
    }
}
