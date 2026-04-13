import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { City } from '../../../core/services/city.service';

@Component({
  selector: 'app-register-doctor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register-doctor.html',
  styleUrl: './register-doctor.scss'
})
export class RegisterDoctor {
  name = '';
  email = '';
  phone = '';
  password = '';
  showPassword = false;
  city: City = 'Chennai';
  hospitalName = '';
  specialization = '';
  readonly specializations: string[] = [
    'General Physician',
    'Dermatologist',
    'Dentist',
    'Pediatrician',
    'ENT Specialist',
    'Orthopedic',
    'Cardiologist',
    'Diabetologist',
    'Gynecologist',
    'Physiotherapist',
    'Psychiatrist',
    'Neurologist',
    'Gastroenterologist',
    'Urologist',
    'Ophthalmologist'
  ];

  workingHoursStart = '09:00';
  workingHoursEnd = '17:00';
  slotIntervalMinutes = 15;
  fee: number | null = null;
  clinicAddress = '';
  lat: number | null = null;
  lng: number | null = null;

  error = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  async submit(): Promise<void> {
    this.error = '';

    if (!this.hospitalName.trim()) {
      this.error = 'Hospital / Clinic Name is mandatory.';
      return;
    }

    if (this.lat == null || this.lng == null) {
      this.error = 'Latitude & Longitude are mandatory.';
      return;
    }

    if (!this.workingHoursStart || !this.workingHoursEnd) {
      this.error = 'Working hours are mandatory.';
      return;
    }

    if (this.workingHoursEnd <= this.workingHoursStart) {
      this.error = 'Working hours end time must be after start time.';
      return;
    }

    if (!Number.isFinite(this.slotIntervalMinutes) || this.slotIntervalMinutes < 5 || this.slotIntervalMinutes > 120) {
      this.error = 'Slot interval must be between 5 and 120 minutes.';
      return;
    }

    console.log('Sending doctor registration request:', {
      name: this.name, email: this.email, phone: this.phone, city: this.city, specialization: this.specialization
    });
    const res = await this.auth.registerDoctorAsync({
      name: this.name,
      email: this.email,
      phone: this.phone,
      password: this.password,
      city: this.city,
      hospitalName: this.hospitalName,
      specialization: this.specialization,
      fee: this.fee ?? 0,
      clinicAddress: this.clinicAddress,
      lat: this.lat,
      lng: this.lng,
      workingHoursStart: this.workingHoursStart,
      workingHoursEnd: this.workingHoursEnd,
      slotIntervalMinutes: this.slotIntervalMinutes
    });

    console.log('Doctor registration response:', res);

    if (!res.ok) {
      this.error = res.message ?? 'Registration failed';
      return;
    }

    void this.router.navigateByUrl('/doctor/today');
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }
}
