package com.clinic.service;

import com.clinic.dto.AccessRequestResponse;
import com.clinic.entity.*;
import com.clinic.repository.AccessRequestRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@org.springframework.transaction.annotation.Transactional
public class AccessRequestService {

    private final AccessRequestRepository repo;

    public AccessRequestService(AccessRequestRepository repo) {
        this.repo = repo;
    }

    public List<AccessRequestResponse> getForDoctor(Long doctorId) {
        if (doctorId == null) doctorId = 1L;
        return repo.findByDoctorIdOrderByCreatedAtDesc(doctorId).stream()
                .map(this::toResponse).toList();
    }

    public List<AccessRequestResponse> getForPatient(Long patientId) {
        if (patientId == null) patientId = 1L;
        return repo.findByPatientIdOrderByCreatedAtDesc(patientId).stream()
                .map(this::toResponse).toList();
    }

    public AccessRequestResponse createRequest(Long doctorId, String doctorName,
                                                Long patientId, String patientName) {
        // If pending request already exists, return it
        Optional<AccessRequest> existing = repo.findByDoctorIdAndPatientIdAndStatus(
                doctorId, patientId, AccessRequestStatus.PENDING);
        if (existing.isPresent()) {
            return toResponse(existing.get());
        }

        AccessRequest ar = AccessRequest.builder()
                .doctorId(doctorId)
                .doctorName(doctorName)
                .patientId(patientId)
                .patientName(patientName)
                .status(AccessRequestStatus.PENDING)
                .build();
        ar = repo.save(ar);
        return toResponse(ar);
    }

    public Optional<AccessRequestResponse> approve(Long id, AccessScope scope) {
        return repo.findById(id).map(ar -> {
            ar.setStatus(AccessRequestStatus.APPROVED);
            ar.setApprovedScope(scope);
            return toResponse(repo.save(ar));
        });
    }

    public Optional<AccessRequestResponse> reject(Long id) {
        return repo.findById(id).map(ar -> {
            ar.setStatus(AccessRequestStatus.REJECTED);
            ar.setApprovedScope(null);
            return toResponse(repo.save(ar));
        });
    }

    public boolean hasAccess(Long doctorId, Long patientId) {
        // Check direct approval for this doctor
        boolean direct = repo.existsByDoctorIdAndPatientIdAndStatusAndApprovedScopeIn(
                doctorId, patientId, AccessRequestStatus.APPROVED,
                List.of(AccessScope.THIS_DOCTOR, AccessScope.ALL_DOCTORS));
        if (direct) return true;

        // Check if patient approved ALL_DOCTORS for any doctor
        return repo.existsByPatientIdAndStatusAndApprovedScopeIn(
                patientId, AccessRequestStatus.APPROVED, List.of(AccessScope.ALL_DOCTORS));
    }

    private AccessRequestResponse toResponse(AccessRequest ar) {
        if (ar == null) return null;
        return AccessRequestResponse.builder()
                .id(ar.getId() != null ? String.valueOf(ar.getId()) : "0")
                .doctorId(ar.getDoctorId() != null ? String.valueOf(ar.getDoctorId()) : "0")
                .doctorName(ar.getDoctorName() != null ? ar.getDoctorName() : "Doctor")
                .patientId(ar.getPatientId() != null ? String.valueOf(ar.getPatientId()) : "0")
                .patientName(ar.getPatientName() != null ? ar.getPatientName() : "Patient")
                .status(ar.getStatus() != null ? ar.getStatus().name() : "PENDING")
                .approvedScope(ar.getApprovedScope() != null ? ar.getApprovedScope().name() : null)
                .createdAtIso(ar.getCreatedAt() != null ? ar.getCreatedAt().toString() : null)
                .updatedAtIso(ar.getUpdatedAt() != null ? ar.getUpdatedAt().toString() : null)
                .build();
    }
}
