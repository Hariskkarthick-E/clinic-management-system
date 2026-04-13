package com.clinic.config;

import com.clinic.entity.*;
import com.clinic.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// 🔥 DISABLED to prevent startup crash
@Component
public class DataSeeder implements CommandLineRunner {

    @Value("${app.seed-data:false}")
    private boolean seedData;

    private final UserRepository userRepo;
    private final DoctorRepository doctorRepo;
    private final MedicalServiceRepository svcRepo;
    private final PasswordEncoder encoder;

    public DataSeeder(UserRepository userRepo, DoctorRepository doctorRepo,
                      MedicalServiceRepository svcRepo, PasswordEncoder encoder) {
        this.userRepo = userRepo;
        this.doctorRepo = doctorRepo;
        this.svcRepo = svcRepo;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (!seedData) return;

        // Seed Medical Services for Chennai if empty
        if (svcRepo.count() == 0) {
            svcRepo.save(MedicalService.builder().name("General Consultation").city("Chennai").build());
            svcRepo.save(MedicalService.builder().name("Dental Checkup").city("Chennai").build());
            svcRepo.save(MedicalService.builder().name("Pediatric Care").city("Chennai").build());
            svcRepo.save(MedicalService.builder().name("Eye Examination").city("Chennai").build());
        }

        if (userRepo.count() > 0) return;

        String hash = encoder.encode("Test@123");

        // Seed a default patient user
        User patientUser = User.builder()
                .email("patient@example.com")
                .phone("1234567890")
                .passwordHash(hash)
                .role(UserRole.PATIENT)
                .name("Test Patient")
                .build();
        userRepo.save(patientUser);

        // Seed Dr. Arjun Menon for Chennai
        User doctorUser = User.builder()
                .email("arjun@example.com")
                .phone("0987654321")
                .passwordHash(hash)
                .role(UserRole.DOCTOR)
                .name("Dr. Arjun Menon")
                .build();
        userRepo.save(doctorUser);

        Doctor arjun = Doctor.builder()
                .user(doctorUser)
                .name("Dr. Arjun Menon")
                .specialization("General Physician")
                .hospitalName("City Care Hospital")
                .city("Chennai")
                .clinicAddress("T. Nagar, Chennai")
                .fee(400.0)
                .rating(4.8)
                .timings("09:00 AM - 05:00 PM")
                .build();
        doctorRepo.save(arjun);
    }
}