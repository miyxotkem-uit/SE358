package vn.edu.uit.se358.summercampaign.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.service.PermissionService;

@RestController
@RequestMapping("/api/v1/coordinator")
public class PermissionController {
    private final PermissionService permissions;
    public PermissionController(PermissionService permissions) { this.permissions=permissions; }
    public record RoleRequest(@NotNull @Pattern(regexp="VOLUNTEER|COORDINATOR|PRIMARY_COORDINATOR") String role,
        @NotBlank @Size(max=64) String expectedRevision) {}
    public record StatusRequest(@NotNull @Pattern(regexp="ACTIVE|INACTIVE") String status,
        @NotBlank @Size(max=64) String expectedRevision) {}
    public record AssignRequest(@NotNull UUID coordinatorId,@NotBlank @Size(max=64) String expectedRevision) {}
    public record RevokeRequest(@NotBlank @Size(max=64) String expectedRevision) {}
    @GetMapping("/permissions/context") public Map<String,Object> context() { return permissions.context(); }
    @GetMapping("/permissions/snapshot") public Map<String,Object> snapshot() { return permissions.administration(); }
    @GetMapping("/campaigns/{id}/access") public Map<String,Object> campaign(@PathVariable UUID id) { return permissions.campaignAccess(id); }
    @GetMapping("/permission-operations/{key}") public Map<String,Object> operation(@PathVariable String key) { return permissions.operation(key); }
    @PostMapping("/users/{id}/role") public Map<String,Object> role(@PathVariable UUID id,
        @RequestHeader("Idempotency-Key") String key,@Valid @RequestBody RoleRequest body) {
        return permissions.execute(key,"change-role",id,body.role(),body.expectedRevision());
    }
    @PostMapping("/users/{id}/status") public Map<String,Object> status(@PathVariable UUID id,
        @RequestHeader("Idempotency-Key") String key,@Valid @RequestBody StatusRequest body) {
        return permissions.execute(key,"change-status",id,body.status(),body.expectedRevision());
    }
    @PostMapping("/campaigns/{id}/assignments") public Map<String,Object> assign(@PathVariable UUID id,
        @RequestHeader("Idempotency-Key") String key,@Valid @RequestBody AssignRequest body) {
        return permissions.execute(key,"assign",id,body.coordinatorId().toString(),body.expectedRevision());
    }
    @PostMapping("/assignments/{id}/revoke") public Map<String,Object> revoke(@PathVariable UUID id,
        @RequestHeader("Idempotency-Key") String key,@Valid @RequestBody RevokeRequest body) {
        return permissions.execute(key,"revoke",id,"",body.expectedRevision());
    }
}
