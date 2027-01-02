package com.hospital.dto;

import java.time.LocalDateTime;
import java.util.Set;

public class EmployeeResponse {

    private Long id;
    private String username;
    private String email;
    private String accountRole;
    private Set<Long> assignedRoleIds;
    private Set<String> assignedRoleNames;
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
            Set<Long> assignedRoleIds,
            Set<String> assignedRoleNames,
            Boolean enabled,
            LocalDateTime createdAt,
            Set<String> permissions) {

        this.id = id;
        this.username = username;
        this.email = email;
        this.accountRole = accountRole;
        this.assignedRoleIds = assignedRoleIds;
        this.assignedRoleNames = assignedRoleNames;
        this.enabled = enabled;
        this.createdAt = createdAt;
        this.permissions = permissions;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getAccountRole() {
        return accountRole;
    }

    public Set<Long> getAssignedRoleIds() {
        return assignedRoleIds;
    }

    public Set<String> getAssignedRoleNames() {
        return assignedRoleNames;
    }

    public Boolean getEnabled() {
        return enabled;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Set<String> getPermissions() {
        return permissions;
    }
}