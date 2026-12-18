
package com.hospital.repository;

import com.hospital.entity.Admission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdmissionRepository extends JpaRepository<Admission, Long> {

    long countByRoom_IdAndStatusIgnoreCase(Long roomId, String status);
}
