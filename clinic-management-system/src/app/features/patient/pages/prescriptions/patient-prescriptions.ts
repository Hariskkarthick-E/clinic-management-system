import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { Prescription, PrescriptionService } from '../../../../core/services/prescription.service';

@Component({
  selector: 'app-patient-prescriptions',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page">
      <h2>Prescriptions</h2>
      <p class="muted">View and download your prescriptions (PDF) with filters and sorting.</p>

      <div class="filters">
        <div class="field">
          <label>Date from</label>
          <input type="date" [(ngModel)]="from" (ngModelChange)="apply()" />
        </div>
        <div class="field">
          <label>Date to</label>
          <input type="date" [(ngModel)]="to" (ngModelChange)="apply()" />
        </div>
        <div class="field">
          <label>Doctor</label>
          <select [(ngModel)]="doctor" (ngModelChange)="apply()">
            <option value="">All</option>
            <option *ngFor="let d of doctors" [value]="d">{{ d }}</option>
          </select>
        </div>
        <div class="field">
          <label>Sort</label>
          <select [(ngModel)]="sort" (ngModelChange)="apply()">
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      <div class="card" *ngIf="filtered.length === 0">No prescriptions found.</div>

      <div class="table" *ngIf="filtered.length > 0">
        <div class="thead">
          <div>Date</div>
          <div>Doctor</div>
          <div>Diagnosis</div>
          <div>Actions</div>
        </div>
        <div class="trow" *ngFor="let p of filtered">
          <div>{{ p.createdAtIso | date:'mediumDate' }}</div>
          <div class="strong">{{ p.doctorName }}</div>
          <div class="muted2">{{ p.diagnosis }}</div>
          <div class="row-actions">
            <a class="btn secondary" [routerLink]="['/patient/prescriptions', p.id]">View / PDF</a>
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
    .muted2 { color:#6b7280; font-size:0.9rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .filters { display:grid; grid-template-columns: 1fr 1fr 1.2fr 1fr; gap:0.75rem; background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:0.9rem; }
    .field { display:flex; flex-direction:column; gap:0.35rem; }
    label { font-size:0.85rem; color:#374151; }
    input, select { border:1px solid #e5e7eb; border-radius:12px; padding:0.6rem 0.7rem; outline:none; }
    input:focus, select:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,0.12); }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:900; border-radius:12px; padding:0.55rem 0.85rem; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1fr 1.2fr 1.6fr 1fr; gap:0.75rem; padding:0.85rem 1rem; background:#f9fafb; font-weight:900; color:#111827; }
    .trow { display:grid; grid-template-columns: 1fr 1.2fr 1.6fr 1fr; gap:0.75rem; padding:0.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .strong { font-weight:900; color:#111827; }
    .row-actions { display:flex; justify-content:flex-end; }
    @media (max-width: 900px) { .filters { grid-template-columns: 1fr; } .thead, .trow { grid-template-columns: 1fr; } .row-actions { justify-content:flex-start; } .muted2 { white-space:normal; } }
  `
  ]
})
export class PatientPrescriptions {
  all: Prescription[] = [];
  filtered: Prescription[] = [];
  doctors: string[] = [];

  from = '';
  to = '';
  doctor = '';
  sort: 'latest' | 'oldest' = 'latest';

  constructor(
    private readonly auth: AuthService,
    private readonly rx: PrescriptionService
  ) {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.all = this.rx.listForPatient(user.id);
    }

    this.doctors = Array.from(new Set(this.all.map((p) => p.doctorName))).sort((a, b) => a.localeCompare(b));
    this.apply();
  }

  apply(): void {
    const from = this.from ? new Date(this.from).getTime() : null;
    const to = this.to ? new Date(this.to + 'T23:59:59').getTime() : null;

    let list = this.all.filter((p) => {
      const t = new Date(p.createdAtIso).getTime();
      const inFrom = from == null || t >= from;
      const inTo = to == null || t <= to;
      const inDoctor = !this.doctor || p.doctorName === this.doctor;
      return inFrom && inTo && inDoctor;
    });

    list = [...list].sort((a, b) =>
      this.sort === 'latest'
        ? b.createdAtIso.localeCompare(a.createdAtIso)
        : a.createdAtIso.localeCompare(b.createdAtIso)
    );

    this.filtered = list;
  }
}
