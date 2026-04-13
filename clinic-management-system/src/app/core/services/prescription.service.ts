import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export type FoodInstruction = 'BEFORE_FOOD' | 'AFTER_FOOD';

export interface PrescriptionMedicine {
  id: string;
  tabletName: string;
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
  foodInstruction: FoodInstruction;
  durationDays: number;
}

export interface Prescription {
  id: string;
  appointmentId: string;

  clinicName: string;
  hospitalName: string;
  doctorName: string;
  doctorRegistrationNo: string;

  patientName: string;
  age: number;
  weight: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';

  diagnosis: string;
  testRecommendations?: string;
  doctorAdvice: string;

  medicines: PrescriptionMedicine[];

  createdAtIso: string;

  doctorId: string;
  patientId: string;
}

@Injectable({
  providedIn: 'root'
})
export class PrescriptionService {
  private apiUrl = `${environment.apiUrl}/api/prescriptions`;

  private cachedPatient: Prescription[] = [];
  private cachedDoctor: Prescription[] = [];

  constructor(private readonly http: HttpClient) {}

  listForPatient(patientId: string): Prescription[] {
    this.http.get<Prescription[]>(`${this.apiUrl}/patient/${patientId}`).subscribe({
      next: (list) => { this.cachedPatient = list; }
    });
    return this.cachedPatient;
  }

  listForDoctor(doctorId: string): Prescription[] {
    this.http.get<Prescription[]>(`${this.apiUrl}/doctor/${doctorId}`).subscribe({
      next: (list) => { this.cachedDoctor = list; }
    });
    return this.cachedDoctor;
  }

  getById(id: string): Prescription | null {
    // Search caches first
    const all = [...this.cachedPatient, ...this.cachedDoctor];
    return all.find((p) => p.id === id) ?? null;
  }

  getByAppointmentId(appointmentId: string): Prescription | null {
    const all = [...this.cachedPatient, ...this.cachedDoctor];
    return all.find((p) => p.appointmentId === appointmentId) ?? null;
  }

  create(input: Omit<Prescription, 'id' | 'createdAtIso'>): Prescription {
    const placeholder: Prescription = {
      ...input,
      id: `rx_pending_${Date.now()}`,
      createdAtIso: new Date().toISOString()
    };
    this.cachedDoctor.unshift(placeholder);
    return placeholder;
  }

  upsertForAppointment(input: Omit<Prescription, 'id' | 'createdAtIso'>): { ok: boolean; prescription?: Prescription; message?: string } {
    // Fire async call
    this.http.post<{ ok: boolean; prescription?: Prescription; message?: string }>(this.apiUrl, input).subscribe({
      next: (res) => {
        if (res.ok && res.prescription) {
          // Update or insert in doctor cache
          const idx = this.cachedDoctor.findIndex((p) => p.appointmentId === input.appointmentId);
          if (idx >= 0) {
            this.cachedDoctor[idx] = res.prescription;
          } else {
            this.cachedDoctor.unshift(res.prescription);
          }
        }
      }
    });

    const placeholder: Prescription = {
      ...input,
      id: `rx_pending_${Date.now()}`,
      createdAtIso: new Date().toISOString()
    };

    return { ok: true, prescription: placeholder };
  }

  // Async versions for components that need results
  async getByIdAsync(id: string): Promise<Prescription | null> {
    try {
      return await firstValueFrom(this.http.get<Prescription>(`${this.apiUrl}/${id}`));
    } catch {
      return null;
    }
  }

  async getByAppointmentIdAsync(appointmentId: string): Promise<Prescription | null> {
    try {
      return await firstValueFrom(this.http.get<Prescription>(`${this.apiUrl}/appointment/${appointmentId}`));
    } catch {
      return null;
    }
  }

  async loadForPatient(patientId: string): Promise<Prescription[]> {
    try {
      this.cachedPatient = await firstValueFrom(this.http.get<Prescription[]>(`${this.apiUrl}/patient/${patientId}`));
    } catch { this.cachedPatient = []; }
    return this.cachedPatient;
  }

  async loadForDoctor(doctorId: string): Promise<Prescription[]> {
    try {
      this.cachedDoctor = await firstValueFrom(this.http.get<Prescription[]>(`${this.apiUrl}/doctor/${doctorId}`));
    } catch { this.cachedDoctor = []; }
    return this.cachedDoctor;
  }
}
