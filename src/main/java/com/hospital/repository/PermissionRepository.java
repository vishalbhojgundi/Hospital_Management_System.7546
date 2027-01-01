
package com.hospital.repository;

import com.hospital.entity.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PermissionRepository
        extends JpaRepository<Permission, Long> {

    Optional<Permission> findByModuleCodeAndActionCode(
            String moduleCode,
            String actionCode
    );
}
