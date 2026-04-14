import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { City } from './city.service';
import { firstValueFrom, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type AppointmentStatus = 'REQUESTED' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';

export interface Appointment {
  id: string;
  city: City;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  hospitalName: string;
  specialization: string;
  serviceId: string;
  serviceName: string;
  slotIso: string;
  endIso?: string;
  status: AppointmentStatus;
  createdAtIso: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = `${environment.apiUrl}/api/appointments`;

  private cachedPatient: Appointment[] = [];
  private cachedDoctor: Appointment[] = [];

  constructor(private readonly http: HttpClient) {}

  listAll(): Appointment[] {
    return [...this.cachedPatient, ...this.cachedDoctor];
  }

  listForPatient(patientId: string): Appointment[] {
    this._loadPatient();
    return this.cachedPatient;
  }

  listForDoctor(doctorId: string): Appointment[] {
    this._loadDoctor();
    return this.cachedDoctor;
  }

  listDoctorRequests(doctorId: string): Appointment[] {
    return this.cachedDoctor.filter((a) => a.status === 'REQUESTED');
  }

  createRequest(input: Omit<Appointment, 'id' | 'status' | 'createdAtIso'>): Observable<Appointment> {
    // Convert IDs to numbers for the backend (Long types)
    const payload = {
      city: input.city,
      doctorId: Number(input.doctorId),
      doctorName: input.doctorName,
      hospitalName: input.hospitalName,
      specialization: input.specialization,
      serviceId: Number(input.serviceId),
      serviceName: input.serviceName,
      slotIso: input.slotIso,
      endIso: input.endIso
    };

    console.log('Posting Appointment Request:', payload);
    return this.http.post<Appointment>(this.apiUrl, payload);
  }

  updateStatus(id: string, status: AppointmentStatus): Appointment | null {
    this.http.put<Appointment>(`${this.apiUrl}/${id}/status`, { status }).subscribe({
      next: (res) => {
        this._updateInCache(res);
      }
    });

    // Update local cache immediately
    const all = [...this.cachedPatient, ...this.cachedDoctor];
    const found = all.find((a) => a.id === id);
    if (found) {
      found.status = status;
      return found;
    }
    return null;
  }

  isSlotLocked(doctorId: string, slotIso: string): boolean {
    // Check local cache first; the backend check happens at booking time
    const all = [...this.cachedPatient, ...this.cachedDoctor];
    return all.some((a) => a.doctorId === doctorId && a.slotIso === slotIso && a.status !== 'REJECTED');
  }

  // --- async loaders called on init ---
  async loadForPatient(): Promise<Appointment[]> {
    try {
      this.cachedPatient = await firstValueFrom(this.http.get<Appointment[]>(`${this.apiUrl}/patient`));
    } catch { this.cachedPatient = []; }
    return this.cachedPatient;
  }

  async loadForDoctor(): Promise<Appointment[]> {
    try {
      this.cachedDoctor = await firstValueFrom(this.http.get<Appointment[]>(`${this.apiUrl}/doctor`));
    } catch { this.cachedDoctor = []; }
    return this.cachedDoctor;
  }

  async loadDoctorRequests(): Promise<Appointment[]> {
    try {
      const list = await firstValueFrom(this.http.get<Appointment[]>(`${this.apiUrl}/doctor/requests`));
      this.cachedDoctor = list || [];
      return this.cachedDoctor;
    } catch (err) {
      console.error('Failed to load doctor requests', err);
      this.cachedDoctor = [];
      return [];
    }
  }

  private _loadPatient(): void {
    this.http.get<Appointment[]>(`${this.apiUrl}/patient`).subscribe({
      next: (list) => { this.cachedPatient = list; }
    });
  }

  private _loadDoctor(): void {
    this.http.get<Appointment[]>(`${this.apiUrl}/doctor`).subscribe({
      next: (list) => { this.cachedDoctor = list; }
    });
  }

  private _updateInCache(appt: Appointment): void {
    for (const cache of [this.cachedPatient, this.cachedDoctor]) {
      const idx = cache.findIndex((a) => a.id === appt.id);
      if (idx >= 0) cache[idx] = appt;
    }
  }
}
