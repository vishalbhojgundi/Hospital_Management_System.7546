
package com.hospital.repository;

import com.hospital.entity.Admission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdmissionRepository extends JpaRepository<Admission, Long> {

    // Count occupied beds in a room
    long countByRoom_IdAndStatusIgnoreCase(
            Long roomId,
            String status
    );

    // Check whether a patient already has an active admission
    boolean existsByPatient_IdAndStatusIgnoreCase(
            Long patientId,
            String status
    );

    // Check for another active admission, excluding the current record
    boolean existsByPatient_IdAndStatusIgnoreCaseAndIdNot(
            Long patientId,
            String status,
            Long admissionId
    );
}
