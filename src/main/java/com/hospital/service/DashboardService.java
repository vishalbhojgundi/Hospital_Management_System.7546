
package com.hospital.service;

import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.AdmissionRepository;
import com.hospital.repository.RoomRepository;
import com.hospital.repository.StaffRepository;
import com.hospital.repository.MedicineRepository;
import com.hospital.repository.BillRepository;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class DashboardService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final AdmissionRepository admissionRepository;
    private final RoomRepository roomRepository;
    private final StaffRepository staffRepository;
    private final MedicineRepository medicineRepository;
    private final BillRepository billRepository;

    public DashboardService(
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            AppointmentRepository appointmentRepository,
            AdmissionRepository admissionRepository,
            RoomRepository roomRepository,
            StaffRepository staffRepository,
            MedicineRepository medicineRepository,
            BillRepository billRepository) {

        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.admissionRepository = admissionRepository;
        this.roomRepository = roomRepository;
        this.staffRepository = staffRepository;
        this.medicineRepository = medicineRepository;
        this.billRepository = billRepository;
    }

    public Map<String, Object> getDashboardSummary() {

        Map<String, Object> summary = new HashMap<>();

        summary.put("totalPatients", patientRepository.count());
        summary.put("totalDoctors", doctorRepository.count());
        summary.put("totalAppointments", appointmentRepository.count());
        summary.put("totalAdmissions", admissionRepository.count());
        summary.put("totalRooms", roomRepository.count());
        summary.put("totalStaff", staffRepository.count());
        summary.put("totalMedicines", medicineRepository.count());
        summary.put("totalBills", billRepository.count());

        return summary;
    }
}
