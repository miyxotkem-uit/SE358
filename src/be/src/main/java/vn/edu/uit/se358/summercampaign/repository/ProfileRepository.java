package vn.edu.uit.se358.summercampaign.repository;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ProfileRepository {
    private final NamedParameterJdbcTemplate jdbc;

    public ProfileRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record Profile(
        UUID id,
        String email,
        String fullName,
        String phone,
        String role,
        String status
    ) {}

    private Profile mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new Profile(
            UUID.fromString(rs.getString("id")),
            rs.getString("email"),
            rs.getString("full_name"),
            rs.getString("phone"),
            rs.getString("role"),
            rs.getString("status")
        );
    }

    public Optional<Profile> findById(UUID id) {
        String sql = "SELECT id, email, full_name, phone, role, status FROM profiles WHERE id = :id";
        List<Profile> list = jdbc.query(sql, new MapSqlParameterSource("id", id), this::mapRow);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public Optional<Profile> findByIdForUpdate(UUID id) {
        String sql = "SELECT id, email, full_name, phone, role, status FROM profiles WHERE id = :id FOR UPDATE";
        List<Profile> list = jdbc.query(sql, new MapSqlParameterSource("id", id), this::mapRow);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public void upsertOnboarding(UUID id, String email, String fullName, String phone) {
        String sql = """
            INSERT INTO profiles (id, email, full_name, phone, role, status)
            VALUES (:id, :email, :fullName, :phone, 'VOLUNTEER', 'ACTIVE')
            ON CONFLICT (id) DO UPDATE
            SET full_name = EXCLUDED.full_name,
                phone = COALESCE(EXCLUDED.phone, profiles.phone),
                updated_at = timezone('Asia/Ho_Chi_Minh', now())
        """;
        jdbc.update(sql, new MapSqlParameterSource()
            .addValue("id", id)
            .addValue("email", email)
            .addValue("fullName", fullName)
            .addValue("phone", phone));
    }

    public int countActivePrimaryCoordinators() {
        String sql = "SELECT COUNT(*) FROM profiles WHERE role = 'PRIMARY_COORDINATOR' AND status = 'ACTIVE'";
        Integer count = jdbc.queryForObject(sql, new MapSqlParameterSource(), Integer.class);
        return count != null ? count : 0;
    }
}
