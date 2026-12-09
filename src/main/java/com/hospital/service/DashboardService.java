package com.hospital.service;

import com.hospital.repository.*;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class DashboardService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final StaffRepository staffRepository;
    private final RoomRepository roomRepository;
    private final AppointmentRepository appointmentRepository;
    private final AdmissionRepository admissionRepository;
    private final MedicineRepository medicineRepository;

    public DashboardService(
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            StaffRepository staffRepository,
            RoomRepository roomRepository,
            AppointmentRepository appointmentRepository,
            AdmissionRepository admissionRepository,
            MedicineRepository medicineRepository) {

        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.staffRepository = staffRepository;
        this.roomRepository = roomRepository;
        this.appointmentRepository = appointmentRepository;
        this.admissionRepository = admissionRepository;
        this.medicineRepository = medicineRepository;
    }

    public Map<String, Long> getDashboardStatistics() {

        Map<String, Long> statistics = new LinkedHashMap<>();

        statistics.put("totalPatients", patientRepository.count());
        statistics.put("totalDoctors", doctorRepository.count());
        statistics.put("totalStaff", staffRepository.count());
        statistics.put("totalRooms", roomRepository.count());
        statistics.put("totalAppointments", appointmentRepository.count());
        statistics.put("totalAdmissions", admissionRepository.count());
        statistics.put("totalMedicines", medicineRepository.count());

        return statistics;
    }
}