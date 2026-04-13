import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Appointment, AppointmentService } from '../../../../core/services/appointment.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-doctor-today',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page">
      <div class="head">
        <div>
          <h2>Today’s Appointments</h2>
          <p class="muted">Accepted appointments scheduled for today.</p>
        </div>
        <button type="button" class="btn secondary" (click)="refresh()">Refresh</button>
      </div>

      <div class="card" *ngIf="today.length === 0">No appointments for today.</div>

      <div class="table" *ngIf="today.length > 0">
        <div class="thead">
          <div>Patient</div>
          <div>Service</div>
          <div>Time</div>
          <div>Actions</div>
        </div>
        <div class="trow" *ngFor="let a of today">
          <div class="strong">{{ a.patientName }}</div>
          <div>{{ a.serviceName }}</div>
          <div>{{ a.slotIso | date: 'shortTime' }}</div>
          <div class="actions">
            <a class="btn secondary" [routerLink]="['/doctor/prescriptions/create', a.id]">Create Prescription</a>
            <a class="btn" [routerLink]="['/doctor/appointments']">Open All</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .page { display:flex; flex-direction:column; gap:.75rem; }
    .head { display:flex; justify-content:space-between; align-items:end; gap:1rem; }
    h2 { margin:0; font-size:1.35rem; font-weight:900; color:#111827; }
    .muted { margin:0.25rem 0 0; color:#6b7280; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.4fr 1.2fr 0.9fr 1.5fr; gap:0.75rem; padding:0.85rem 1rem; background:#f9fafb; font-weight:900; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.4fr 1.2fr 0.9fr 1.5fr; gap:0.75rem; padding:0.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .strong { font-weight:900; color:#111827; }
    .actions { display:flex; justify-content:flex-end; gap:0.5rem; flex-wrap:wrap; }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:900; border-radius:12px; padding:0.55rem 0.85rem; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    @media (max-width: 900px) { .head { flex-direction:column; align-items:flex-start; } .thead, .trow { grid-template-columns: 1fr; } .actions { justify-content:flex-start; } }
  `
  ]
})
export class DoctorToday {
  today: Appointment[] = [];
  private doctorId: string | null = null;

  constructor(
    private readonly appts: AppointmentService,
    private readonly auth: AuthService
  ) {
    const user = this.auth.getCurrentUser();
    this.doctorId = user?.id ?? null;
    this.refresh();
  }

  refresh(): void {
    if (!this.doctorId) {
      this.today = [];
      return;
    }
    const all = this.appts.listForDoctor(this.doctorId);
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    this.today = all.filter((a) => {
      if (a.status !== 'ACCEPTED') return false;
      const dt = new Date(a.slotIso);
      return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
    });
  }
}
