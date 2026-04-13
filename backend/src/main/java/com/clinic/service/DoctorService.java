package com.clinic.service;

import com.clinic.dto.DoctorResponse;
import com.clinic.entity.Doctor;
import com.clinic.repository.DoctorRepository;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepo;

    public DoctorService(DoctorRepository doctorRepo) {
        this.doctorRepo = doctorRepo;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getDoctorsByCity(String city) {
        return doctorRepo.findByCity(city).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<DoctorResponse> getDoctorById(Long id) {
        return doctorRepo.findById(id).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<String> getSpecializations(String city) {
        return doctorRepo.findByCity(city).stream()
                .map(Doctor::getSpecialization)
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    public Optional<Doctor> getDoctorEntityByUserId(Long userId) {
        return doctorRepo.findByUserId(userId);
    }

    private DoctorResponse toResponse(Doctor d) {
        String doctorId = (d.getUser() != null) ? String.valueOf(d.getUser().getId()) : String.valueOf(d.getId());
        return DoctorResponse.builder()
                .id(doctorId)
                .name(d.getName())
                .hospitalName(d.getHospitalName())
                .specialization(d.getSpecialization())
                .fee(d.getFee())
                .timings(d.getTimings())
                .clinicAddress(d.getClinicAddress())
                .lat(d.getLat())
                .lng(d.getLng())
                .rating(d.getRating())
                .city(d.getCity())
                .build();
    }
}
