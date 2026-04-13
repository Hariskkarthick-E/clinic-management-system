package com.clinic.service;

import com.clinic.dto.ServiceResponse;
import com.clinic.entity.MedicalService;
import com.clinic.repository.MedicalServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MedicalServiceService {

    private final MedicalServiceRepository repo;

    public MedicalServiceService(MedicalServiceRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> getServicesByCity(String city) {
        return repo.findByCity(city).stream()
                .filter(java.util.Objects::nonNull)
                .map(this::toResponse)
                .toList();
    }

    private ServiceResponse toResponse(MedicalService s) {
        return ServiceResponse.builder()
                .id(String.valueOf(s.getId()))
                .name(s.getName())
                .city(s.getCity())
                .build();
    }
}
