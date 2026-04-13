import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { Prescription, PrescriptionService } from '../../../../core/services/prescription.service';

function escapeCsv(value: unknown): string {
  const s = String(value ?? '');
  const escaped = s.replace(/"/g, '""');
  return `"${escaped}"`;
}

@Component({
  selector: 'app-doctor-records',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page">
      <h2>Consultation Records</h2>
      <p class="muted">View prescriptions you created and download them.</p>

      <div class="filters">
        <div class="field">
          <label>Search patient</label>
          <input [(ngModel)]="q" (ngModelChange)="apply()" placeholder="Patient name..." />
        </div>
        <div class="field">
          <label>Sort</label>
          <select [(ngModel)]="sort" (ngModelChange)="apply()">
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        <div class="field actions">
          <button type="button" class="btn secondary" (click)="downloadCsv()" [disabled]="filtered.length===0">Export CSV</button>
        </div>
      </div>

      <div class="card" *ngIf="filtered.length === 0">No records found.</div>

      <div class="table" *ngIf="filtered.length > 0">
        <div class="thead">
          <div>Patient</div>
          <div>Date</div>
          <div>Appointment</div>
          <div>Actions</div>
        </div>
        <div class="trow" *ngFor="let p of filtered">
          <div class="strong">{{ p.patientName }}</div>
          <div>{{ p.createdAtIso | date:'medium' }}</div>
          <div class="muted2">{{ p.appointmentId }}</div>
          <div class="row-actions">
            <a class="btn secondary" [routerLink]="['/doctor/prescriptions', p.id]">View / PDF</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .page { display:flex; flex-direction:column; gap:.75rem; }
    h2 { margin:0; font-size:1.35rem; font-weight:800; color:#111827; }
    .muted { margin:0; color:#6b7280; }
    .muted2 { color:#6b7280; font-size:0.9rem; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .filters { display:grid; grid-template-columns: 1.6fr 1fr 1fr; gap:0.75rem; background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:0.9rem; }
    .field { display:flex; flex-direction:column; gap:0.35rem; }
    label { font-size:0.85rem; color:#374151; }
    input, select { border:1px solid #e5e7eb; border-radius:12px; padding:0.6rem 0.7rem; outline:none; }
    input:focus, select:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,0.12); }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:900; border-radius:12px; padding:0.55rem 0.85rem; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    .btn:disabled { opacity:.6; cursor:not-allowed; }
    .actions { justify-content:flex-end; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.4fr 1.1fr 1.2fr 1.2fr; gap:0.75rem; padding:0.85rem 1rem; background:#f9fafb; font-weight:900; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.4fr 1.1fr 1.2fr 1.2fr; gap:0.75rem; padding:0.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .strong { font-weight:900; color:#111827; }
    .row-actions { display:flex; justify-content:flex-end; }
    @media (max-width: 900px) { .filters { grid-template-columns: 1fr; } .thead, .trow { grid-template-columns: 1fr; } .row-actions { justify-content:flex-start; } }
  `
  ]
})
export class DoctorRecords {
  all: Prescription[] = [];
  filtered: Prescription[] = [];

  q = '';
  sort: 'latest' | 'oldest' = 'latest';

  constructor(
    private readonly auth: AuthService,
    private readonly rx: PrescriptionService
  ) {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.all = this.rx.listForDoctor(user.id);
    }
    this.apply();
  }

  apply(): void {
    const q = this.q.trim().toLowerCase();
    let list = this.all.filter((p) => !q || p.patientName.toLowerCase().includes(q));
    list = [...list].sort((a, b) =>
      this.sort === 'latest'
        ? b.createdAtIso.localeCompare(a.createdAtIso)
        : a.createdAtIso.localeCompare(b.createdAtIso)
    );
    this.filtered = list;
  }

  downloadCsv(): void {
    const header = ['id', 'appointmentId', 'patientName', 'doctorName', 'createdAtIso'];
    const body = this.filtered.map((p) => [p.id, p.appointmentId, p.patientName, p.doctorName, p.createdAtIso]);
    const csv = [header, ...body].map((row) => row.map(escapeCsv).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'doctor_consultation_records.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
