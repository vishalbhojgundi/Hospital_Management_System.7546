
package com.hospital.dto;

import java.time.LocalDateTime;
import java.util.Set;

public class EmployeeResponse {

    private Long id;
    private String username;
    private String email;
    private String accountRole;
    private Long assignedRoleId;
    private String assignedRoleName;
    private Boolean enabled;
    private LocalDateTime createdAt;
    private Set<String> permissions;

    public EmployeeResponse() {
    }

    public EmployeeResponse(
            Long id,
            String username,
            String email,
            String accountRole,
            Long assignedRoleId,
            String assignedRoleName,
            Boolean enabled,
            LocalDateTime createdAt,
            Set<String> permissions) {

        this.id = id;
        this.username = username;
        this.email = email;
        this.accountRole = accountRole;
        this.assignedRoleId = assignedRoleId;
        this.assignedRoleName = assignedRoleName;
        this.enabled = enabled;
        this.createdAt = createdAt;
        this.permissions = permissions;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getAccountRole() { return accountRole; }
    public Long getAssignedRoleId() { return assignedRoleId; }
    public String getAssignedRoleName() { return assignedRoleName; }
    public Boolean getEnabled() { return enabled; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public Set<String> getPermissions() { return permissions; }
}
