
package com.hospital.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "permissions",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"module_code", "action_code"}
        )
)
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "module_code", nullable = false, length = 50)
    private String moduleCode;

    @Column(name = "action_code", nullable = false, length = 20)
    private String actionCode;

    public Permission() {
    }

    public Permission(String moduleCode, String actionCode) {
        this.moduleCode = moduleCode;
        this.actionCode = actionCode;
    }

    public Long getId() {
        return id;
    }

    public String getModuleCode() {
        return moduleCode;
    }

    public void setModuleCode(String moduleCode) {
        this.moduleCode = moduleCode;
    }

    public String getActionCode() {
        return actionCode;
    }

    public void setActionCode(String actionCode) {
        this.actionCode = actionCode;
    }
}
