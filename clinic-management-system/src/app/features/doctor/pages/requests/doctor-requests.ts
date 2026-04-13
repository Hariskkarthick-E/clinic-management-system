import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Appointment, AppointmentService } from '../../../../core/services/appointment.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-doctor-requests',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h2>Appointment Requests</h2>
      <p class="muted">Accept or reject appointment requests from patients.</p>

      <div class="card" *ngIf="requests.length === 0">
        No new requests.
      </div>

      <div class="table" *ngIf="requests.length > 0">
        <div class="thead">
          <div>Patient</div>
          <div>Service</div>
          <div>Slot</div>
          <div>Actions</div>
        </div>
        <div class="trow" *ngFor="let a of requests">
          <div>
            <div class="strong">{{ a.patientName }}</div>
            <div class="muted2">{{ a.city }}</div>
          </div>
          <div>{{ a.serviceName }}</div>
          <div>{{ a.slotIso | date: 'medium' }}</div>
          <div class="actions">
            <button type="button" class="btn" (click)="accept(a)">Accept</button>
            <button type="button" class="btn danger" (click)="reject(a)">Reject</button>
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
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.4fr 1.2fr 1.2fr 1.2fr; gap:0.75rem; padding:0.85rem 1rem; background:#f9fafb; font-weight:800; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.4fr 1.2fr 1.2fr 1.2fr; gap:0.75rem; padding:0.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .strong { font-weight:800; color:#111827; }
    .muted2 { color:#6b7280; font-size:0.9rem; }
    .actions { display:flex; gap:0.5rem; justify-content:flex-end; }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:800; border-radius:12px; padding:0.5rem 0.75rem; cursor:pointer; }
    .btn.danger { background:#dc2626; }
  `
  ]
})
export class DoctorRequests {
  requests: Appointment[] = [];
  private doctorId: string | null = null;

  constructor(
    private readonly apptService: AppointmentService,
    private readonly auth: AuthService,
    private readonly notifications: NotificationService
  ) {
    const user = this.auth.getCurrentUser();
    this.doctorId = user?.id ?? null;
    this.refresh();
  }

  refresh(): void {
    if (!this.doctorId) {
      this.requests = [];
      return;
    }
    this.requests = this.apptService.listDoctorRequests(this.doctorId);
  }

  accept(a: Appointment): void {
    this.apptService.updateStatus(a.id, 'ACCEPTED');

    this.notifications.create({
      userId: a.patientId,
      type: 'APPOINTMENT_ACCEPTED',
      title: 'Appointment accepted',
      message: `${a.doctorName} accepted your appointment for ${a.serviceName}.`,
      meta: { appointmentId: a.id }
    });

    this.refresh();
  }

  reject(a: Appointment): void {
    this.apptService.updateStatus(a.id, 'REJECTED');

    this.notifications.create({
      userId: a.patientId,
      type: 'APPOINTMENT_REJECTED',
      title: 'Appointment rejected',
      message: `${a.doctorName} rejected your appointment for ${a.serviceName}.`,
      meta: { appointmentId: a.id }
    });

    this.refresh();
  }
}
