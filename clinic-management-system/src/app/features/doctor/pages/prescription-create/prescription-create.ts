import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Appointment, AppointmentService } from '../../../../core/services/appointment.service';
import {
  FoodInstruction,
  PrescriptionMedicine,
  PrescriptionService
} from '../../../../core/services/prescription.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-prescription-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './prescription-create.html',
  styleUrl: './prescription-create.scss'
})
export class PrescriptionCreate implements OnInit {
  appointment: Appointment | null = null;

  existingId: string | null = null;

  clinicName = 'Digital Clinic';
  doctorRegistrationNo = 'REG-0001';

  patientName = '';
  age: number | null = null;
  weight: number | null = null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' = 'MALE';

  diagnosis = '';
  testRecommendations = '';
  doctorAdvice = '';

  medicines: PrescriptionMedicine[] = [];

  error = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly appts: AppointmentService,
    private readonly rx: PrescriptionService,
    private readonly auth: AuthService,
    private readonly notifications: NotificationService
  ) {}

  ngOnInit(): void {
    const apptId = this.route.snapshot.paramMap.get('appointmentId');
    const user = this.auth.getCurrentUser();

    if (!apptId || !user) return;

    const all = this.appts.listForDoctor(user.id);
    this.appointment = all.find((a) => a.id === apptId) ?? null;

    if (user.hospitalName) {
      this.clinicName = user.hospitalName;
    }

    if (this.appointment) {
      this.patientName = this.appointment.patientName;

      const existing = this.rx.getByAppointmentId(this.appointment.id);
      if (existing) {
        this.existingId = existing.id;
        this.clinicName = existing.hospitalName || existing.clinicName;
        this.doctorRegistrationNo = existing.doctorRegistrationNo;
        this.patientName = existing.patientName;
        this.age = existing.age;
        this.weight = existing.weight;
        this.gender = existing.gender;
        this.diagnosis = existing.diagnosis;
        this.testRecommendations = existing.testRecommendations ?? '';
        this.doctorAdvice = existing.doctorAdvice;
        this.medicines = existing.medicines.map((m) => ({ ...m }));
      }
    }

    if (this.medicines.length === 0) {
      this.addMedicine();
    }
  }

  addMedicine(): void {
    this.medicines.push({
      id: this.mid(),
      tabletName: '',
      breakfast: true,
      lunch: false,
      dinner: true,
      foodInstruction: 'AFTER_FOOD',
      durationDays: 5
    });
  }

  removeMedicine(id: string): void {
    this.medicines = this.medicines.filter((m) => m.id !== id);
    if (this.medicines.length === 0) this.addMedicine();
  }

  save(): void {
    this.error = '';

    const user = this.auth.getCurrentUser();
    if (!user || !this.appointment) {
      this.error = 'Missing appointment/user.';
      return;
    }

    if (!this.clinicName.trim() || !this.doctorRegistrationNo.trim()) {
      this.error = 'Clinic name and registration number are required.';
      return;
    }

    if (!this.patientName.trim() || this.age == null || this.weight == null) {
      this.error = 'Patient name, age and weight are required.';
      return;
    }

    if (!this.diagnosis.trim() || !this.doctorAdvice.trim()) {
      this.error = 'Diagnosis and Doctor Advice are required.';
      return;
    }

    const cleanedMeds = this.medicines
      .filter((m) => m.tabletName.trim())
      .map((m) => ({
        ...m,
        tabletName: m.tabletName.trim(),
        durationDays: Number(m.durationDays) || 0
      }))
      .filter((m) => m.durationDays > 0);

    if (cleanedMeds.length === 0) {
      this.error = 'Add at least one medicine.';
      return;
    }

    const result = this.rx.upsertForAppointment({
      appointmentId: this.appointment.id,
      clinicName: this.clinicName.trim(),
      hospitalName: this.clinicName.trim(),
      doctorName: this.appointment.doctorName,
      doctorRegistrationNo: this.doctorRegistrationNo.trim(),
      patientName: this.patientName.trim(),
      age: Number(this.age),
      weight: Number(this.weight),
      gender: this.gender,
      diagnosis: this.diagnosis.trim(),
      testRecommendations: this.testRecommendations.trim() || undefined,
      doctorAdvice: this.doctorAdvice.trim(),
      medicines: cleanedMeds,
      doctorId: this.appointment.doctorId,
      patientId: this.appointment.patientId
    });

    if (!result.ok || !result.prescription) {
      this.error = result.message ?? 'Unable to save prescription.';
      return;
    }

    const created = result.prescription;

    if (this.appointment.endIso && Date.now() >= Date.parse(this.appointment.endIso)) {
      this.appts.updateStatus(this.appointment.id, 'COMPLETED');
    }

    this.notifications.create({
      userId: this.appointment.patientId,
      type: 'PRESCRIPTION_CREATED',
      title: 'Prescription created',
      message: `${this.appointment.doctorName} created a prescription for your appointment.`,
      meta: { prescriptionId: created.id, appointmentId: this.appointment.id }
    });

    void this.router.navigate(['/doctor/prescriptions', created.id]);
  }

  setFoodInstruction(m: PrescriptionMedicine, value: FoodInstruction): void {
    m.foodInstruction = value;
  }

  private mid(): string {
    return `med_${Math.random().toString(16).slice(2)}_${Date.now()}`;
  }
}
