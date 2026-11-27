package vn.edu.uit.se358.summercampaign;

import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.*;
import com.sun.net.httpserver.HttpServer;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.sql.DriverManager;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Real RSA signatures/JWKS + disposable PostgreSQL; no Supabase/cloud credentials or traffic. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class Hm1IntegrationTest {
    static final UUID USER=UUID.fromString("a0000000-0000-0000-0000-000000000003");
    static final UUID ADMIN=UUID.fromString("a0000000-0000-0000-0000-000000000001");
    static EmbeddedPostgres pg;
    static HttpServer jwks;
    static RSAKey key;
    static String issuer;
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;

    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry) throws Exception {
        key=new RSAKeyGenerator(2048).keyID("local-test-key").generate();
        jwks=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        jwks.createContext("/auth/v1/.well-known/jwks.json",exchange->{
            byte[] body=new JWKSet(key.toPublicJWK()).toString().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type","application/json");
            exchange.sendResponseHeaders(200,body.length);
            try(var out=exchange.getResponseBody()) { out.write(body); }
        });
        jwks.start(); issuer="http://127.0.0.1:"+jwks.getAddress().getPort()+"/auth/v1";
        pg=EmbeddedPostgres.builder().setPort(0).start();
        try(var c=DriverManager.getConnection(pg.getJdbcUrl("postgres","postgres"),"postgres","postgres"); var s=c.createStatement()) {
            // Optional canonical schema comes from the separately maintained DB branch.
            // Both modes run on this disposable PostgreSQL, never on Supabase cloud.
            boolean supabase=Boolean.getBoolean("test.supabaseSchema");
            if(supabase) s.execute("CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS; CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY,email text UNIQUE,raw_user_meta_data jsonb DEFAULT '{}');");
            s.execute(Files.readString(Path.of(System.getProperty("test.schema","../../database/schema.sql"))));
            if(supabase) {
                s.execute("INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES ('"+USER+"','user@example.com','{\"full_name\":\"Test volunteer\"}'),('"+ADMIN+"','admin@example.com','{\"full_name\":\"Test primary\"}'),('"+Hm2IntegrationTest.COORD+"','coordinator@example.com','{\"full_name\":\"Test coordinator\"}'),('"+Hm2IntegrationTest.SECOND+"','second@example.com','{\"full_name\":\"Second primary\"}')");
            } else s.execute("INSERT INTO profiles(id,email,full_name) VALUES ('"+USER+"','user@example.com','Test volunteer'),('"+ADMIN+"','admin@example.com','Test primary')");
            s.execute("UPDATE profiles SET role='PRIMARY_COORDINATOR' WHERE id='"+ADMIN+"'");
        }
        registry.add("spring.datasource.url",()->pg.getJdbcUrl("postgres","postgres"));
        registry.add("spring.datasource.username",()->"postgres");
        registry.add("spring.datasource.password",()->"postgres");
        registry.add("app.auth.issuer",()->issuer);
        registry.add("app.auth.jwks-uri",()->issuer+"/.well-known/jwks.json");
    }
    @AfterAll static void stop() throws Exception { if(jwks!=null) jwks.stop(0); if(pg!=null) pg.close(); }
    static String token(String subject,String iss,String audience,String role,Instant expiry,RSAKey signer) throws Exception {
        var claims=new JWTClaimsSet.Builder().subject(subject).issuer(iss).audience(audience)
            .issueTime(Date.from(Instant.now())).expirationTime(Date.from(expiry))
            .claim("role",role).claim("user_metadata",Map.of("role","PRIMARY_COORDINATOR")).build();
        var jwt=new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build(),claims);
        jwt.sign(new RSASSASigner(signer)); return jwt.serialize();
    }
    static String token(UUID id) throws Exception { return token(id.toString(),issuer,"authenticated","authenticated",Instant.now().plusSeconds(3600),key); }

    @Test void signedTokenReadsProfileWithoutPasswordFields() throws Exception {
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+token(USER)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(USER.toString()))
            .andExpect(jsonPath("$.role").value("VOLUNTEER"))
            .andExpect(jsonPath("$.passwordHash").doesNotExist()).andExpect(jsonPath("$.authVersion").doesNotExist());
    }
    @Test void headerCannotSelectSomeoneElse() throws Exception {
        mvc.perform(get("/api/v1/me").header("X-User-Id",ADMIN)) .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+token(USER)).header("X-User-Id",ADMIN))
            .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(USER.toString()));
    }
    @Test void invalidSignatureIsUnauthorized() throws Exception {
        var other=new RSAKeyGenerator(2048).generate();
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+token(USER.toString(),issuer,"authenticated","authenticated",Instant.now().plusSeconds(3600),other)))
            .andExpect(status().isUnauthorized());
    }
    @Test void expiredTokenIsUnauthorized() throws Exception {
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+token(USER.toString(),issuer,"authenticated","authenticated",Instant.now().minusSeconds(120),key)))
            .andExpect(status().isUnauthorized());
    }
    @Test void missingAudienceOrRoleIsUnauthorizedRatherThanServerError() throws Exception {
        var claims=new JWTClaimsSet.Builder().subject(USER.toString()).issuer(issuer)
            .expirationTime(Date.from(Instant.now().plusSeconds(3600))).build();
        var jwt=new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build(),claims);
        jwt.sign(new RSASSASigner(key));
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+jwt.serialize()))
            .andExpect(status().isUnauthorized());
    }
    @Test void wrongIssuerAudienceRoleOrSubjectIsUnauthorized() throws Exception {
        for(var values:List.of(
            List.of(USER.toString(),"https://other.invalid","authenticated","authenticated"),
            List.of(USER.toString(),issuer,"other-audience","authenticated"),
            List.of(USER.toString(),issuer,"authenticated","service_role"),
            List.of("not-a-uuid",issuer,"authenticated","authenticated"))) {
            mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+token(values.get(0),values.get(1),values.get(2),values.get(3),Instant.now().plusSeconds(3600),key)))
                .andExpect(status().isUnauthorized());
        }
    }
    @Test void disabledAccountIsForbiddenWithExistingToken() throws Exception {
        var accessToken=token(USER);
        jdbc.update("UPDATE profiles SET status='INACTIVE' WHERE id=?",USER);
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+accessToken))
            .andExpect(status().isForbidden()).andExpect(jsonPath("$.error").value("ACCOUNT_INACTIVE"));
        mvc.perform(put("/api/v1/me").header("Authorization","Bearer "+accessToken)
            .contentType("application/json").content("{\"fullName\":\"Blocked update\",\"phone\":null}"))
            .andExpect(status().isForbidden());
        org.junit.jupiter.api.Assertions.assertEquals("Test volunteer",
            jdbc.queryForObject("SELECT full_name FROM profiles WHERE id=?",String.class,USER));
    }
    @Test void unknownAuthIdentityDoesNotAutoCreateProfile() throws Exception {
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+token(UUID.randomUUID())))
            .andExpect(status().isNotFound()).andExpect(jsonPath("$.error").value("PROFILE_NOT_FOUND"));
    }
    @Test void onboardingUsesTokenIdentityAndWhitelistsDisplayName() throws Exception {
        mvc.perform(post("/api/v1/me/onboarding").header("Authorization","Bearer "+token(USER))
            .contentType("application/json").content("{\"displayName\":\"Updated volunteer\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.fullName").value("Updated volunteer"))
            .andExpect(jsonPath("$.role").value("VOLUNTEER"));
        mvc.perform(post("/api/v1/me/onboarding").header("Authorization","Bearer "+token(USER))
            .contentType("application/json").content("{\"displayName\":\"Attack\",\"role\":\"PRIMARY_COORDINATOR\"}"))
            .andExpect(status().isBadRequest());
    }
    @Test void profileUpdateRejectsIdentityAndRoleFields() throws Exception {
        mvc.perform(put("/api/v1/me").header("Authorization","Bearer "+token(USER))
            .contentType("application/json").content("{\"fullName\":\"Name\",\"phone\":null,\"email\":\"other@example.com\"}"))
            .andExpect(status().isBadRequest());
        mvc.perform(put("/api/v1/me").header("Authorization","Bearer "+token(USER))
            .contentType("application/json").content("{\"fullName\":\"\",\"phone\":null}"))
            .andExpect(status().isBadRequest());
    }
    @Test void jwtMetadataCannotGrantCoordinatorAccessAndRoleIsReloaded() throws Exception {
        var accessToken=token(USER);
        mvc.perform(get("/api/v1/manage/campaigns").header("Authorization","Bearer "+accessToken)).andExpect(status().isForbidden());
        jdbc.update("UPDATE profiles SET role='COORDINATOR' WHERE id=?",USER);
        mvc.perform(get("/api/v1/me").header("Authorization","Bearer "+accessToken))
            .andExpect(status().isOk()).andExpect(jsonPath("$.role").value("COORDINATOR"));
    }
    @Test void otherModulesAreNotExposedByHm1EvenWithSignedToken() throws Exception {
        var accessToken=token(ADMIN);
        // Các đường dẫn chưa mở trong SecurityConfig vẫn bị denyAll dù token hợp lệ.
        for(var path:List.of("/api/v1/manage/campaigns","/api/v1/reports")) {
            mvc.perform(get(path).header("Authorization","Bearer "+accessToken)
                .header("X-User-Id",ADMIN)).andExpect(status().isForbidden());
        }
    }
    @Test void shiftAttendanceRequiresBearerTokenAndCoordinatorRole() throws Exception {
        mvc.perform(get("/api/v1/shifts/"+USER+"/attendance")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/shifts/"+USER+"/attendance").header("X-User-Id",ADMIN.toString()))
            .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/shifts/"+USER+"/attendance").header("Authorization","Bearer "+token(USER)))
            .andExpect(status().isForbidden());
    }
    @Test void ownRegistrationsRequireTokenAndIgnoreUserIdHeaderAlone() throws Exception {
        // HM6 mở /me/registrations cho người đã đăng nhập; danh tính lấy từ JWT.
        mvc.perform(get("/api/v1/me/registrations").header("Authorization","Bearer "+token(ADMIN)))
            .andExpect(status().isOk());
        mvc.perform(get("/api/v1/me/registrations")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/me/registrations").header("X-User-Id",ADMIN.toString()))
            .andExpect(status().isUnauthorized());
    }
    @Test void cookieDoesNotAuthenticateAndLocalPasswordEndpointIsAbsent() throws Exception {
        mvc.perform(get("/api/v1/me").cookie(new jakarta.servlet.http.Cookie("JSESSIONID","fake-session"))).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/auth/login").contentType("application/json").content("{}")) .andExpect(status().isUnauthorized());
    }
    @Test void publicReadAndCorsWorkWithoutBroadOriginPermissions() throws Exception {
        mvc.perform(get("/api/v1/public/campaigns")).andExpect(status().isOk());
        mvc.perform(options("/api/v1/me").header("Origin","http://localhost:5173")
            .header("Access-Control-Request-Method","GET").header("Access-Control-Request-Headers","authorization"))
            .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin","http://localhost:5173"));
        mvc.perform(options("/api/v1/me").header("Origin","https://attacker.invalid")
            .header("Access-Control-Request-Method","GET")) .andExpect(status().isForbidden());
    }
}
