package vn.edu.uit.se358.summercampaign;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties="app.hm2-test=true")
@AutoConfigureMockMvc
@Transactional
class Hm2IntegrationTest {
    static final UUID ADMIN=Hm1IntegrationTest.ADMIN, USER=Hm1IntegrationTest.USER;
    static final UUID COORD=UUID.fromString("a0000000-0000-0000-0000-000000000002");
    static final UUID SECOND=UUID.fromString("a0000000-0000-0000-0000-000000000004");
    static final UUID A=UUID.fromString("b0000000-0000-0000-0000-000000000001");
    static final UUID B=UUID.fromString("b0000000-0000-0000-0000-000000000002");
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry) throws Exception { Hm1IntegrationTest.properties(registry); }
    @AfterAll static void close() throws Exception { Hm1IntegrationTest.stop(); }
    @BeforeEach void seed() {
        // Disposable fixture reset; TRUNCATE also works with append-only audit triggers.
        jdbc.execute("TRUNCATE audit_logs,request_records,coordinator_assignments,campaigns CASCADE");
        jdbc.update("UPDATE profiles SET role='PRIMARY_COORDINATOR',status='ACTIVE' WHERE id=?",ADMIN);
        jdbc.update("UPDATE profiles SET role='VOLUNTEER',status='ACTIVE' WHERE id=?",USER);
        jdbc.update("INSERT INTO profiles(id,email,full_name,role) VALUES (?,'coordinator@example.test','Test coordinator','COORDINATOR'),(?,'second@example.test','Second primary','PRIMARY_COORDINATOR') ON CONFLICT(id) DO UPDATE SET role=excluded.role,status='ACTIVE'",COORD,SECOND);
        jdbc.update("INSERT INTO campaigns(id,code,title,location,start_date,end_date,created_by) VALUES (?,'A','Campaign A','Test','2026-01-01','2026-12-31',?),(?,'B','Campaign B','Test','2026-01-01','2026-12-31',?)",A,ADMIN,B,ADMIN);
    }
    String token(UUID actor) throws Exception { return Hm1IntegrationTest.token(actor); }
    String revision() throws Exception {
        return json.readTree(mvc.perform(get("/api/v1/coordinator/permissions/snapshot").header("Authorization","Bearer "+token(ADMIN))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("revision").asText();
    }
    MvcResult command(UUID actor,String path,String key,String body) throws Exception {
        return mvc.perform(post("/api/v1/coordinator/"+path).header("Authorization","Bearer "+token(actor))
            .header("Idempotency-Key",key).contentType("application/json").content(body)).andReturn();
    }
    String key() { return UUID.randomUUID().toString(); }
    String body(String fields,String revision) { return "{"+fields+"\"expectedRevision\":\""+revision+"\"}"; }
    String outcome(MvcResult result) throws Exception { assertEquals(200,result.getResponse().getStatus()); return json.readTree(result.getResponse().getContentAsString()).get("status").asText(); }
    @Test void capabilitiesComeFromDatabaseAndPrivateReadsRejectSpoofedIdentity() throws Exception {
        mvc.perform(get("/api/v1/coordinator/permissions/snapshot").header("X-User-Id",ADMIN).header("role","PRIMARY_COORDINATOR")).andExpect(status().isUnauthorized());
        for(var actor:List.of(USER,COORD)) {
            mvc.perform(get("/api/v1/coordinator/permissions/context").header("Authorization","Bearer "+token(actor)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.capabilities.viewAdministration").value(false))
                .andExpect(jsonPath("$.capabilities.createCampaign").value(actor.equals(COORD)));
            mvc.perform(get("/api/v1/coordinator/permissions/snapshot").header("Authorization","Bearer "+token(actor))).andExpect(status().isForbidden());
            assertEquals(403,command(actor,"users/"+USER+"/role",key(),body("\"role\":\"PRIMARY_COORDINATOR\",",revision())).getResponse().getStatus());
        }
        assertEquals(0,jdbc.queryForObject("SELECT count(*) FROM audit_logs",Integer.class));
    }
    /** L-05: điều phối viên chính tạo chiến dịch không bị tự gán phân công (trigger chỉ nhận COORDINATOR); điều phối viên thì được gán. */
    @Test void primaryCreatesCampaignWithoutSelfAssignmentWhileCoordinatorIsAssigned() throws Exception {
        for(var actor:List.of(ADMIN,COORD)) {
            var code=actor.equals(ADMIN)?"KT-L05-P":"KT-L05-C";
            mvc.perform(post("/api/v1/coordinator/campaigns").header("Authorization","Bearer "+token(actor)).header("X-User-Id",actor)
                    .header("Idempotency-Key",key()).contentType("application/json")
                    .content("{\"draft\":{\"code\":\""+code+"\",\"title\":\"Kiem thu L-05\",\"description\":null,\"location\":\"Test\",\"startDate\":\"2028-07-01\",\"endDate\":\"2028-07-31\"}}"))
                .andExpect(status().isOk());
            var id=jdbc.queryForObject("SELECT id FROM campaigns WHERE code=?",UUID.class,code);
            assertEquals(actor.equals(ADMIN)?0:1,jdbc.queryForObject("SELECT count(*) FROM coordinator_assignments WHERE campaign_id=?",Integer.class,id));
        }
    }
    @Test void grantAndRevokeAreAuditedAndOldTokenLosesCampaignAccessImmediately() throws Exception {
        var oldToken=token(COORD);
        var grant=command(ADMIN,"campaigns/"+A+"/assignments",key(),body("\"coordinatorId\":\""+COORD+"\",",revision()));
        assertEquals("confirmed",outcome(grant));
        mvc.perform(get("/api/v1/coordinator/campaigns/"+A+"/access").header("Authorization","Bearer "+oldToken)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/coordinator/campaigns/"+B+"/access").header("Authorization","Bearer "+oldToken)).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/coordinator/permissions/context").header("Authorization","Bearer "+oldToken))
            .andExpect(jsonPath("$.capabilities.managedCampaignIds[0]").value(A.toString()));
        var assignment=jdbc.queryForObject("SELECT id FROM coordinator_assignments WHERE campaign_id=?",UUID.class,A);
        assertEquals("confirmed",outcome(command(ADMIN,"assignments/"+assignment+"/revoke",key(),body("",revision()))));
        mvc.perform(get("/api/v1/coordinator/campaigns/"+A+"/access").header("Authorization","Bearer "+oldToken)).andExpect(status().isForbidden());
        var audit=jdbc.queryForList("SELECT actor_id,target_id,created_at,details FROM audit_logs ORDER BY created_at");
        assertEquals(2,audit.size());
        for(var entry:audit) { assertEquals(ADMIN,entry.get("actor_id")); assertNotNull(entry.get("created_at")); assertEquals(assignment,entry.get("target_id")); }
    }
    @Test void replayReturnsCommittedReceiptAndCannotChangePayloadOrReadAnotherActorsReceipt() throws Exception {
        String key=key(), body=body("\"role\":\"COORDINATOR\",",revision()),path="users/"+USER+"/role";
        var first=command(ADMIN,path,key,body); assertEquals("confirmed",outcome(first));
        assertEquals(json.readTree(first.getResponse().getContentAsString()),json.readTree(command(ADMIN,path,key,body).getResponse().getContentAsString()));
        assertEquals(1,jdbc.queryForObject("SELECT count(*) FROM audit_logs",Integer.class));
        assertEquals(409,command(ADMIN,path,key,body("\"role\":\"VOLUNTEER\",",revision())).getResponse().getStatus());
        mvc.perform(get("/api/v1/coordinator/permission-operations/"+key).header("Authorization","Bearer "+token(SECOND))).andExpect(jsonPath("$.status").value("unknown"));
    }
    @Test void staleDuplicateInvalidAssignmentAndUnknownFieldsNeverChangePermissions() throws Exception {
        String original=revision();
        assertEquals("confirmed",outcome(command(ADMIN,"campaigns/"+A+"/assignments",key(),body("\"coordinatorId\":\""+COORD+"\",",original))));
        var stale=command(ADMIN,"users/"+USER+"/role",key(),body("\"role\":\"COORDINATOR\",",original));
        assertEquals("STALE",json.readTree(stale.getResponse().getContentAsString()).get("code").asText());
        var duplicate=command(ADMIN,"campaigns/"+A+"/assignments",key(),body("\"coordinatorId\":\""+COORD+"\",",revision()));
        assertEquals("DUPLICATE",json.readTree(duplicate.getResponse().getContentAsString()).get("code").asText());
        var invalid=command(ADMIN,"campaigns/"+A+"/assignments",key(),body("\"coordinatorId\":\""+ADMIN+"\",",revision()));
        assertEquals("INVALID",json.readTree(invalid.getResponse().getContentAsString()).get("code").asText());
        assertEquals(400,command(ADMIN,"users/"+USER+"/role",key(),body("\"role\":\"COORDINATOR\",\"actorId\":\""+ADMIN+"\",",revision())).getResponse().getStatus());
        assertEquals(1,jdbc.queryForObject("SELECT count(*) FROM audit_logs",Integer.class));
    }
    @Test void lastPrimaryCannotBeDemotedOrDisabledAndStatusChangesApplyToOldTokens() throws Exception {
        jdbc.update("UPDATE profiles SET role='COORDINATOR' WHERE id=?",SECOND);
        for(var field:List.of("role","status")) {
            var result=command(ADMIN,"users/"+ADMIN+"/"+field,key(),body("\""+field+"\":\""+(field.equals("role")?"COORDINATOR":"INACTIVE")+"\",",revision()));
            assertEquals("rejected",outcome(result)); assertEquals("LAST_PRIMARY",json.readTree(result.getResponse().getContentAsString()).get("code").asText());
        }
        var oldToken=token(COORD);
        assertEquals("confirmed",outcome(command(ADMIN,"users/"+COORD+"/status",key(),body("\"status\":\"INACTIVE\",",revision()))));
        mvc.perform(get("/api/v1/coordinator/permissions/context").header("Authorization","Bearer "+oldToken))
            .andExpect(status().isForbidden()).andExpect(jsonPath("$.error").value("ACCOUNT_INACTIVE"));
    }
    @Test void selfDemotionCanRecoverOwnReceiptButCannotAdministerWithSameJwt() throws Exception {
        String key=key();
        assertEquals("confirmed",outcome(command(ADMIN,"users/"+ADMIN+"/role",key,body("\"role\":\"COORDINATOR\",",revision()))));
        mvc.perform(get("/api/v1/coordinator/permission-operations/"+key).header("Authorization","Bearer "+token(ADMIN)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("confirmed"));
        mvc.perform(get("/api/v1/coordinator/permissions/snapshot").header("Authorization","Bearer "+token(ADMIN))).andExpect(status().isForbidden());
    }
    @Test @Transactional(propagation=Propagation.NOT_SUPPORTED)
    void simultaneousDemotionsRetainOneActivePrimaryAfterCommit() throws Exception {
        var revision=revision(); var executor=Executors.newFixedThreadPool(2); var start=new CountDownLatch(1);
        try {
            var futures=new ArrayList<Future<String>>();
            for(var id:List.of(ADMIN,SECOND)) futures.add(executor.submit(()->{
                start.await(); return outcome(command(id,"users/"+id+"/role",key(),body("\"role\":\"COORDINATOR\",",revision)));
            }));
            start.countDown(); var outcomes=new ArrayList<String>();
            for(var future:futures) outcomes.add(future.get(15,TimeUnit.SECONDS));
            assertEquals(1,Collections.frequency(outcomes,"confirmed")); assertEquals(1,Collections.frequency(outcomes,"rejected"));
            assertEquals(1,jdbc.queryForObject("SELECT count(*) FROM profiles WHERE role='PRIMARY_COORDINATOR' AND status='ACTIVE'",Integer.class));
        } finally { executor.shutdownNow(); }
    }
}
