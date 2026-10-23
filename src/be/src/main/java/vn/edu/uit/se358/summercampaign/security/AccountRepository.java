package vn.edu.uit.se358.summercampaign.security;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Business profile only. Passwords and sessions belong to Supabase Auth. */
@Repository
public class AccountRepository {
    private final JdbcTemplate jdbc;
    public AccountRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    public record Account(UUID id, String email, String fullName, String phone, String role, String status) {
        public Map<String,Object> profile() {
            var data = new LinkedHashMap<String,Object>();
            data.put("id",id); data.put("email",email); data.put("fullName",fullName);
            data.put("phone",phone); data.put("role",role); data.put("status",status);
            return data;
        }
    }
    public Optional<Account> byId(UUID id) {
        return jdbc.query("SELECT id,email,full_name,phone,role,status FROM profiles WHERE id=?",
            (rs,row)->new Account(rs.getObject("id",UUID.class),rs.getString("email"),
                rs.getString("full_name"),rs.getString("phone"),rs.getString("role"),rs.getString("status")),id)
            .stream().findFirst();
    }
}
