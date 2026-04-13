import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Appointment, AppointmentService } from '../../../../core/services/appointment.service';
import { AuthService } from '../../../../core/services/auth.service';

function escapeCsv(value: unknown): string {
  const s = String(value ?? '');
  const escaped = s.replace(/"/g, '""');
  return `"${escaped}"`;
}

@Component({
  selector: 'app-patient-appointments',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h2>Appointments</h2>
      <p class="muted">Track your appointment requests and history.</p>

      <div class="toolbar">
        <button type="button" class="btn secondary" (click)="downloadCsv()" [disabled]="appointments.length === 0">
          Download CSV
        </button>
      </div>

      <div class="card" *ngIf="appointments.length === 0">
        No appointments yet. Go to <strong>Search Doctors</strong> and book a slot.
      </div>

      <div class="table" *ngIf="appointments.length > 0">
        <div class="thead">
          <div>Doctor</div>
          <div>Service</div>
          <div>Slot</div>
          <div>Status</div>
        </div>
        <div class="trow" *ngFor="let a of appointments">
          <div>
            <div class="strong">{{ a.doctorName }}</div>
            <div class="muted2">{{ a.hospitalName }}</div>
            <div class="muted2">{{ a.specialization }}</div>
          </div>
          <div>{{ a.serviceName }}</div>
          <div>{{ a.slotIso | date: 'medium' }}</div>
          <div>
            <span class="badge" [class.req]="a.status==='REQUESTED'" [class.acc]="a.status==='ACCEPTED'" [class.rej]="a.status==='REJECTED'" [class.com]="a.status==='COMPLETED'">
              {{ a.status }}
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .page { display: flex; flex-direction: column; gap: .75rem; }
    h2 { margin: 0; font-size: 1.35rem; font-weight: 800; color: #111827; }
    .muted { margin: 0; color: #6b7280; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .toolbar { display:flex; justify-content:flex-end; }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:800; border-radius:12px; padding:0.55rem 0.85rem; cursor:pointer; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    .btn:disabled { opacity:.6; cursor:not-allowed; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.4fr 1.2fr 1.2fr .8fr; gap:0.75rem; padding:0.85rem 1rem; background:#f9fafb; font-weight:800; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.4fr 1.2fr 1.2fr .8fr; gap:0.75rem; padding:0.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .strong { font-weight:800; color:#111827; }
    .muted2 { color:#6b7280; font-size:0.9rem; }
    .badge { display:inline-flex; align-items:center; padding:0.25rem 0.5rem; border-radius:999px; border:1px solid #e5e7eb; font-weight:800; font-size:0.78rem; }
    .badge.req { background:#fef3c7; border-color:#fde68a; }
    .badge.acc { background:#dbeafe; border-color:#bfdbfe; }
    .badge.rej { background:#fee2e2; border-color:#fecaca; }
    .badge.com { background:#dcfce7; border-color:#bbf7d0; }
  `
  ]
})
export class PatientAppointments {
  appointments: Appointment[] = [];

  constructor(
    private readonly apptService: AppointmentService,
    private readonly auth: AuthService
  ) {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.appointments = this.apptService.listForPatient(user.id);
    }
  }

  downloadCsv(): void {
    const rows = this.appointments;
    const header = ['id', 'doctorName', 'hospitalName', 'specialization', 'serviceName', 'slotIso', 'endIso', 'status', 'city'];
    const body = rows.map((r) => [
      r.id,
      r.doctorName,
      r.hospitalName,
      r.specialization,
      r.serviceName,
      r.slotIso,
      r.endIso ?? '',
      r.status,
      r.city
    ]);

    const csv = [header, ...body]
      .map((line) => line.map(escapeCsv).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'patient_appointments.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
