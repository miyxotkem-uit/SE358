package vn.edu.uit.se358.summercampaign.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.uit.se358.summercampaign.exception.BusinessException;
import vn.edu.uit.se358.summercampaign.security.AccessService;
import vn.edu.uit.se358.summercampaign.security.AccountRepository;

/** HM2 permissions use current database state, never JWT role metadata or client capabilities. */
@Service
public class PermissionService {
    private final JdbcTemplate jdbc;
    private final AccessService access;
    private final AccountRepository accounts;
    private final ObjectMapper json;
    public PermissionService(JdbcTemplate jdbc,AccessService access,AccountRepository accounts,ObjectMapper json) {
        this.jdbc=jdbc; this.access=access; this.accounts=accounts; this.json=json;
    }
    // Shared with the Supabase last-primary trigger. Always acquire before reading mutable permissions.
    private void lock() { jdbc.execute("SELECT pg_advisory_xact_lock(35801)"); }
    @Transactional public Map<String,Object> context() {
        lock(); var actor=access.current();
        boolean primary="PRIMARY_COORDINATOR".equals(actor.role());
        // L-06 (nhóm chốt 13/11/2026): điều phối viên chính và điều phối viên ACTIVE đều được tạo chiến dịch, khớp API tạo.
        boolean coordinator=primary || "COORDINATOR".equals(actor.role());
        List<String> managed=primary
            ? jdbc.query("SELECT id FROM campaigns ORDER BY id",(rs,n)->rs.getString(1))
            : "COORDINATOR".equals(actor.role())
                ? jdbc.query("SELECT campaign_id FROM coordinator_assignments WHERE coordinator_id=? ORDER BY campaign_id",(rs,n)->rs.getString(1),actor.id())
                : List.of();
        return Map.of("account",Map.of("id",actor.id(),"fullName",actor.fullName(),"role",actor.role(),"status",actor.status()),
            "capabilities",Map.of("viewAdministration",primary,"changeRoles",primary,"changeAccountStatus",primary,
                "assignmentCampaignIds",primary?managed:List.of(),"managedCampaignIds",managed,"createCampaign",coordinator));
    }
    @Transactional public Map<String,Object> campaignAccess(UUID id) {
        lock(); access.campaign(id);
        var campaigns=jdbc.queryForList("SELECT id,title FROM campaigns WHERE id=?",id);
        if(campaigns.isEmpty()) throw new BusinessException("NOT_FOUND","Không tìm thấy chiến dịch.",HttpStatus.NOT_FOUND);
        return campaigns.getFirst();
    }
    @Transactional public Map<String,Object> administration() { lock(); access.primary(); return snapshot(); }
    private Map<String,Object> snapshot() {
        var result=new LinkedHashMap<String,Object>();
        result.put("accounts",jdbc.queryForList("SELECT id,full_name AS \"fullName\",email,role,status FROM profiles ORDER BY id"));
        result.put("campaigns",jdbc.queryForList("SELECT id,title FROM campaigns ORDER BY id"));
        result.put("assignments",jdbc.queryForList("SELECT id,campaign_id AS \"campaignId\",coordinator_id AS \"coordinatorId\" FROM coordinator_assignments ORDER BY id"));
        result.put("activePrimaryCount",primaryCount());
        result.put("revision",hash(encode(result)));
        return result;
    }
    private int primaryCount() { return jdbc.queryForObject("SELECT count(*) FROM profiles WHERE role='PRIMARY_COORDINATOR' AND status='ACTIVE'",Integer.class); }
    private String encode(Object value) {
        try { return json.writeValueAsString(value); } catch(Exception ex) { throw new IllegalStateException("Cannot encode permission receipt",ex); }
    }
    private String hash(String value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch(Exception ex) { throw new IllegalStateException(ex); }
    }
    private Map<String,Object> decode(String value) {
        try { return json.readValue(value,new TypeReference<Map<String,Object>>(){}); }
        catch(Exception ex) { throw new IllegalStateException("Cannot decode permission receipt",ex); }
    }
    private void validateKey(String key) {
        if(key==null || !key.matches("[A-Za-z0-9_-]{16,128}"))
            throw new BusinessException("INVALID","Idempotency-Key không hợp lệ.",HttpStatus.BAD_REQUEST);
    }
    @Transactional public Map<String,Object> operation(String key) {
        validateKey(key); var actor=access.current();
        var rows=jdbc.queryForList("SELECT response_body::text AS body FROM request_records WHERE actor_id=? AND request_key=? AND left(action_type,4)='HM2_'",actor.id(),key);
        return rows.isEmpty()?Map.of("status","unknown","operationId",key):decode((String)rows.getFirst().get("body"));
    }
    @Transactional public Map<String,Object> execute(String key,String type,UUID target,String value,String expected) {
        validateKey(key); lock(); var actor=access.current();
        String fingerprint=hash(encode(List.of(type,target.toString(),value,expected)));
        var previous=jdbc.queryForList("SELECT payload_hash,response_body::text AS body,action_type FROM request_records WHERE actor_id=? AND request_key=?",actor.id(),key);
        if(!previous.isEmpty()) {
            if(!fingerprint.equals(previous.getFirst().get("payload_hash")) || !previous.getFirst().get("action_type").toString().startsWith("HM2_"))
                throw new BusinessException("IDEMPOTENCY_CONFLICT","Key đã dùng cho nội dung khác.",HttpStatus.CONFLICT);
            // A self-demoted actor can recover only their own already-committed receipt.
            return decode((String)previous.getFirst().get("body"));
        }
        access.primary();
        Map<String,Object> result;
        String action="HM2_"+type.toUpperCase(Locale.ROOT).replace('-','_');
        try {
            if(!expected.equals(snapshot().get("revision"))) reject("STALE","Dữ liệu đã thay đổi. Tải lại và xác nhận trên dữ liệu mới.");
            var audit=apply(type,target,value,actor.id());
            jdbc.update("INSERT INTO audit_logs(actor_id,action,target_type,target_id,details) VALUES (?,?,?,?,?::jsonb)",
                actor.id(),action,audit.get("targetType"),audit.get("targetId"),encode(audit));
            result=Map.of("status","confirmed","snapshot",Map.of("revision",snapshot().get("revision")));
        } catch(Rejected ex) { result=Map.of("status","rejected","code",ex.code,"message",ex.getMessage()); }
        jdbc.update("INSERT INTO request_records(actor_id,request_key,action_type,target_id,payload_hash,response_status,response_body) VALUES (?,?,?,?,?,200,?::jsonb)",
            actor.id(),key,action,target,fingerprint,encode(result));
        return result;
    }
    private Map<String,Object> apply(String type,UUID target,String value,UUID actor) {
        if(type.equals("change-role") || type.equals("change-status")) {
            var person=accounts.byId(target).orElseThrow(()->new Rejected("NOT_FOUND","Không tìm thấy tài khoản."));
            boolean role=type.equals("change-role");
            if(!(role?Set.of("VOLUNTEER","COORDINATOR","PRIMARY_COORDINATOR"):Set.of("ACTIVE","INACTIVE")).contains(value)) reject("INVALID","Giá trị không hợp lệ.");
            if(value.equals(role?person.role():person.status())) reject("INVALID","Thông tin không thay đổi.");
            if(person.role().equals("PRIMARY_COORDINATOR") && person.status().equals("ACTIVE") &&
                !(role?value.equals("PRIMARY_COORDINATOR"):value.equals("ACTIVE")) && primaryCount()<=1)
                reject("LAST_PRIMARY","Phải giữ ít nhất một điều phối viên chính đang hoạt động.");
            // Match the DB cleanup trigger even when testing against the original main schema.
            if((role && !value.equals("COORDINATOR")) || (!role && value.equals("INACTIVE")))
                jdbc.update("DELETE FROM coordinator_assignments WHERE coordinator_id=?",target);
            jdbc.update(role?"UPDATE profiles SET role=?,updated_at=CURRENT_TIMESTAMP WHERE id=?":"UPDATE profiles SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",value,target);
            return Map.of("targetType","PROFILE","targetId",target,"before",role?person.role():person.status(),"after",value);
        }
        if(type.equals("assign")) {
            if(jdbc.queryForObject("SELECT count(*) FROM campaigns WHERE id=?",Integer.class,target)==0) reject("NOT_FOUND","Không tìm thấy chiến dịch.");
            UUID coordinator=UUID.fromString(value);
            var person=accounts.byId(coordinator).orElseThrow(()->new Rejected("NOT_FOUND","Không tìm thấy tài khoản."));
            if(!person.role().equals("COORDINATOR") || !person.status().equals("ACTIVE")) reject("INVALID","Chỉ phân công điều phối viên đang hoạt động.");
            if(jdbc.queryForObject("SELECT count(*) FROM coordinator_assignments WHERE campaign_id=? AND coordinator_id=?",Integer.class,target,coordinator)>0) reject("DUPLICATE","Tài khoản đã được phân công chiến dịch này.");
            UUID id=UUID.randomUUID();
            jdbc.update("INSERT INTO coordinator_assignments(id,campaign_id,coordinator_id,assigned_by) VALUES (?,?,?,?)",id,target,coordinator,actor);
            return Map.of("targetType","CAMPAIGN_ASSIGNMENT","targetId",id,"campaignId",target,"coordinatorId",coordinator);
        }
        if(type.equals("revoke")) {
            var rows=jdbc.queryForList("SELECT campaign_id,coordinator_id FROM coordinator_assignments WHERE id=?",target);
            if(rows.isEmpty()) reject("NOT_FOUND","Phân công không tồn tại hoặc đã thu hồi.");
            jdbc.update("DELETE FROM coordinator_assignments WHERE id=?",target);
            return Map.of("targetType","CAMPAIGN_ASSIGNMENT","targetId",target,"campaignId",rows.getFirst().get("campaign_id"),"coordinatorId",rows.getFirst().get("coordinator_id"));
        }
        throw new Rejected("INVALID","Thao tác không hợp lệ.");
    }
    private static final class Rejected extends RuntimeException {
        final String code;
        Rejected(String code,String message) { super(message); this.code=code; }
    }
    private void reject(String code,String message) { throw new Rejected(code,message); }
}
