package com.clinic.service;

import com.clinic.dto.AppointmentResponse;
import com.clinic.dto.CreateAppointmentRequest;
import com.clinic.entity.Appointment;
import com.clinic.entity.AppointmentStatus;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.DoctorRepository;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository repo;
    private final DoctorRepository doctorRepo;

    public AppointmentService(AppointmentRepository repo, DoctorRepository doctorRepo) {
        this.repo = repo;
        this.doctorRepo = doctorRepo;
    }

    public AppointmentResponse createRequest(CreateAppointmentRequest req, Long patientId, String patientName) {
        // Check slot availability
        boolean slotTaken = repo.existsByDoctorIdAndSlotIsoAndStatusNot(
                req.getDoctorId(), req.getSlotIso(), AppointmentStatus.REJECTED);
        if (slotTaken) {
            throw new RuntimeException("This slot is no longer available. Please choose another time.");
        }

        Appointment appt = Appointment.builder()
                .city(req.getCity())
                .patientId(patientId)
                .patientName(patientName)
                .doctorId(req.getDoctorId())
                .doctorName(req.getDoctorName())
                .hospitalName(req.getHospitalName())
                .specialization(req.getSpecialization())
                .serviceId(req.getServiceId())
                .serviceName(req.getServiceName())
                .slotIso(req.getSlotIso())
                .endIso(req.getEndIso())
                .status(AppointmentStatus.REQUESTED)
                .build();

        appt = repo.save(appt);
        return toResponse(appt);
    }

    public List<AppointmentResponse> getForPatient(Long patientId) {
        if (patientId == null) patientId = 1L;
        return repo.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDoctorAppointments(Long userId) {
        Optional<com.clinic.entity.Doctor> doc = doctorRepo.findByUserId(userId);
        if (doc.isEmpty()) return List.of();
        
        return repo.findByDoctorIdOrderByCreatedAtDesc(doc.get().getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDoctorRequests(Long userId) {
        Optional<com.clinic.entity.Doctor> doc = doctorRepo.findByUserId(userId);
        if (doc.isEmpty()) return List.of();

        return repo.findByDoctorIdAndStatus(doc.get().getId(), AppointmentStatus.REQUESTED).stream()
                .map(this::toResponse)
                .toList();
    }

    public Optional<AppointmentResponse> updateStatus(Long id, AppointmentStatus status) {
        return repo.findById(id).map(appt -> {
            appt.setStatus(status);
            return toResponse(repo.save(appt));
        });
    }

    public boolean isSlotLocked(Long doctorId, String slotIso) {
        return repo.existsByDoctorIdAndSlotIsoAndStatusNot(doctorId, slotIso, AppointmentStatus.REJECTED);
    }

    private String computeEndIso(String startIso, int minutes) {
        try {
            Instant start = Instant.parse(startIso);
            return start.plusSeconds(minutes * 60L).toString();
        } catch (Exception e) {
            return startIso;
        }
    }

    private AppointmentResponse toResponse(Appointment a) {
        if (a == null) return null;
        return AppointmentResponse.builder()
                .id(String.valueOf(a.getId()))
                .city(a.getCity())
                .patientId(String.valueOf(a.getPatientId()))
                .patientName(a.getPatientName())
                .doctorId(String.valueOf(a.getDoctorId()))
                .doctorName(a.getDoctorName())
                .hospitalName(a.getHospitalName())
                .specialization(a.getSpecialization())
                .serviceId(String.valueOf(a.getServiceId()))
                .serviceName(a.getServiceName())
                .slotIso(a.getSlotIso())
                .endIso(a.getEndIso())
                .status(a.getStatus() != null ? a.getStatus().name() : "REQUESTED")
                .createdAtIso(a.getCreatedAt() != null ? a.getCreatedAt().toString() : null)
                .build();
    }
}
