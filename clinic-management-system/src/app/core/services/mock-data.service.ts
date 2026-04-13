import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { City } from './city.service';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MedicalService {
  id: string;
  name: string;
  city: City;
}

export interface DoctorDirectoryItem {
  id: string;
  name: string;
  hospitalName: string;
  specialization: string;
  fee: number;
  timings: string;
  clinicAddress: string;
  lat: number;
  lng: number;
  rating: number;
  city: City;
}

@Injectable({
  providedIn: 'root'
})
export class MockDataService {
  private apiUrl = `${environment.apiUrl}/api`;
  private readonly DOCTOR_API = `${this.apiUrl}/doctors`;
  private readonly SERVICE_API = `${this.apiUrl}/services`;

  private doctorCache = new Map<City, DoctorDirectoryItem[]>();
  private serviceCache = new Map<City, MedicalService[]>();
  private specCache = new Map<City, string[]>();

  constructor(private readonly http: HttpClient) {}

  getServices(city: City): MedicalService[] {
    if (this.serviceCache.has(city)) {
      return this.serviceCache.get(city)!;
    }

    // Fire async load
    this.http.get<MedicalService[]>(`${this.SERVICE_API}?city=${city}`).subscribe({
      next: (list) => { this.serviceCache.set(city, list); }
    });

    return this.serviceCache.get(city) ?? [];
  }

  getDoctors(city: City): DoctorDirectoryItem[] {
    if (this.doctorCache.has(city)) {
      return this.doctorCache.get(city)!;
    }

    // Fire async load
    this.http.get<DoctorDirectoryItem[]>(`${this.DOCTOR_API}?city=${city}`).subscribe({
      next: (list) => { this.doctorCache.set(city, list); }
    });

    return this.doctorCache.get(city) ?? [];
  }

  getAllSpecializations(city: City): string[] {
    if (this.specCache.has(city)) {
      return this.specCache.get(city)!;
    }

    this.http.get<string[]>(`${this.DOCTOR_API}/specializations?city=${city}`).subscribe({
      next: (list) => { this.specCache.set(city, list); }
    });

    return this.specCache.get(city) ?? [];
  }

  // Pre-load methods for components that need data immediately
  async preloadDoctors(city: City): Promise<DoctorDirectoryItem[]> {
    try {
      const list = await firstValueFrom(this.http.get<DoctorDirectoryItem[]>(`${this.DOCTOR_API}?city=${city}`));
      this.doctorCache.set(city, list);
      return list;
    } catch {
      return [];
    }
  }

  async preloadServices(city: City): Promise<MedicalService[]> {
    try {
      const list = await firstValueFrom(this.http.get<MedicalService[]>(`${this.SERVICE_API}?city=${city}`));
      this.serviceCache.set(city, list);
      return list;
    } catch {
      return [];
    }
  }

  async preloadSpecializations(city: City): Promise<string[]> {
    try {
      const list = await firstValueFrom(this.http.get<string[]>(`${this.DOCTOR_API}/specializations?city=${city}`));
      this.specCache.set(city, list);
      return list;
    } catch {
      return [];
    }
  }
}
