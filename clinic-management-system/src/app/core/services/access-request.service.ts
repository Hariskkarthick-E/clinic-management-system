import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export type AccessRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type AccessScope = 'THIS_DOCTOR' | 'ALL_DOCTORS';

export interface AccessRequest {
  id: string;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  status: AccessRequestStatus;
  approvedScope?: AccessScope;
  createdAtIso: string;
  updatedAtIso: string;
}

@Injectable({
  providedIn: 'root'
})
export class AccessRequestService {
  private apiUrl = `${environment.apiUrl}/api/access-requests`;

  private cachedDoctor: AccessRequest[] = [];
  private cachedPatient: AccessRequest[] = [];

  constructor(private readonly http: HttpClient) {}

  listForDoctor(doctorId: string): AccessRequest[] {
    this.http.get<AccessRequest[]>(`${this.apiUrl}/doctor`).subscribe({
      next: (list) => { this.cachedDoctor = list; }
    });
    return this.cachedDoctor;
  }

  listForPatient(patientId: string): AccessRequest[] {
    this.http.get<AccessRequest[]>(`${this.apiUrl}/patient`).subscribe({
      next: (list) => { this.cachedPatient = list; }
    });
    return this.cachedPatient;
  }

  createRequest(input: { doctorId: string; doctorName: string; patientId: string; patientName: string }): AccessRequest {
    const placeholder: AccessRequest = {
      id: `acr_pending_${Date.now()}`,
      ...input,
      status: 'PENDING',
      createdAtIso: new Date().toISOString(),
      updatedAtIso: new Date().toISOString()
    };

    this.http.post<AccessRequest>(this.apiUrl, {
      patientId: Number(input.patientId),
      patientName: input.patientName
    }).subscribe({
      next: (res) => {
        const idx = this.cachedDoctor.findIndex((r) => r.id === placeholder.id);
        if (idx >= 0) this.cachedDoctor[idx] = res;
        else this.cachedDoctor.unshift(res);
      }
    });

    this.cachedDoctor.unshift(placeholder);
    return placeholder;
  }

  approve(id: string, scope: AccessScope): AccessRequest | null {
    this.http.put<AccessRequest>(`${this.apiUrl}/${id}/approve`, { scope }).subscribe({
      next: (res) => { this._updateCache(res); }
    });

    const found = this._find(id);
    if (found) {
      found.status = 'APPROVED';
      found.approvedScope = scope;
    }
    return found;
  }

  reject(id: string): AccessRequest | null {
    this.http.put<AccessRequest>(`${this.apiUrl}/${id}/reject`, {}).subscribe({
      next: (res) => { this._updateCache(res); }
    });

    const found = this._find(id);
    if (found) {
      found.status = 'REJECTED';
      found.approvedScope = undefined;
    }
    return found;
  }

  hasAccess(doctorId: string, patientId: string): boolean {
    const all = [...this.cachedDoctor, ...this.cachedPatient];

    const direct = all.some(
      (r) =>
        r.patientId === patientId &&
        r.doctorId === doctorId &&
        r.status === 'APPROVED' &&
        (r.approvedScope === 'THIS_DOCTOR' || r.approvedScope === 'ALL_DOCTORS')
    );
    if (direct) return true;

    return all.some(
      (r) => r.patientId === patientId && r.status === 'APPROVED' && r.approvedScope === 'ALL_DOCTORS'
    );
  }

  // Async loaders
  async loadForDoctor(): Promise<AccessRequest[]> {
    try {
      this.cachedDoctor = await firstValueFrom(this.http.get<AccessRequest[]>(`${this.apiUrl}/doctor`));
    } catch { this.cachedDoctor = []; }
    return this.cachedDoctor;
  }

  async loadForPatient(): Promise<AccessRequest[]> {
    try {
      this.cachedPatient = await firstValueFrom(this.http.get<AccessRequest[]>(`${this.apiUrl}/patient`));
    } catch { this.cachedPatient = []; }
    return this.cachedPatient;
  }

  private _find(id: string): AccessRequest | null {
    return [...this.cachedDoctor, ...this.cachedPatient].find((r) => r.id === id) ?? null;
  }

  private _updateCache(ar: AccessRequest): void {
    for (const cache of [this.cachedDoctor, this.cachedPatient]) {
      const idx = cache.findIndex((r) => r.id === ar.id);
      if (idx >= 0) cache[idx] = ar;
    }
  }
}
