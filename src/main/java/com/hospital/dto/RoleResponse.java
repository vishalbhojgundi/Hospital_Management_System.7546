
package com.hospital.dto;

import java.util.Set;

public class RoleResponse {

    private Long id;
    private String name;
    private String description;
    private Boolean enabled;
    private Set<String> permissions;

    public RoleResponse() {
    }

    public RoleResponse(
            Long id,
            String name,
            String description,
            Boolean enabled,
            Set<String> permissions) {

        this.id = id;
        this.name = name;
        this.description = description;
        this.enabled = enabled;
        this.permissions = permissions;
    }

    public Long getId() { return id; }

    public String getName() { return name; }

    public String getDescription() { return description; }

    public Boolean getEnabled() { return enabled; }

    public Set<String> getPermissions() { return permissions; }
}
