
package com.hospital.repository;

import com.hospital.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {

    boolean existsByBillNumber(String billNumber);

    boolean existsByBillNumberAndIdNot(String billNumber, Long id);

    boolean existsByAdmission_Id(Long admissionId);

    Optional<Bill> findByAdmission_Id(Long admissionId);
}
