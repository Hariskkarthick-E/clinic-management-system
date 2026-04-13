import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, AppUser } from '../../../../core/services/auth.service';
import { AccessRequest, AccessRequestService } from '../../../../core/services/access-request.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-doctor-access-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h2>Patient Access Requests</h2>
      <p class="muted">Request access to a patient’s medical history. Patient controls consent.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label>Select patient</label>
            <select [(ngModel)]="selectedPatientId">
              <option value="">Choose patient</option>
              <option *ngFor="let p of patients" [value]="p.id">{{ p.name }} ({{ p.phone }})</option>
            </select>
          </div>

          <button class="btn" type="button" (click)="request()" [disabled]="!selectedPatientId">
            Request Access
          </button>
        </div>

        <div *ngIf="info" class="info">{{ info }}</div>
      </div>

      <div class="table" *ngIf="requests.length > 0">
        <div class="thead">
          <div>Patient</div>
          <div>Status</div>
          <div>Scope</div>
          <div>Updated</div>
        </div>

        <div class="trow" *ngFor="let r of requests">
          <div>
            <div class="strong">{{ r.patientName }}</div>
            <div class="muted2">{{ r.patientId }}</div>
          </div>
          <div>
            <span class="badge" [class.pending]="r.status==='PENDING'" [class.approved]="r.status==='APPROVED'" [class.rejected]="r.status==='REJECTED'">
              {{ r.status }}
            </span>
          </div>
          <div class="muted2">{{ r.approvedScope || '-' }}</div>
          <div class="muted2">{{ r.updatedAtIso | date:'medium' }}</div>
        </div>
      </div>

      <div class="card" *ngIf="requests.length === 0">No access requests yet.</div>
    </div>
  `,
  styles: [
    `
    .page { display:flex; flex-direction:column; gap:.75rem; }
    h2 { margin:0; font-size:1.35rem; font-weight:900; color:#111827; }
    .muted { margin:0; color:#6b7280; }
    .muted2 { color:#6b7280; font-size:0.9rem; }
    .strong { font-weight:900; color:#111827; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .row { display:flex; gap:0.75rem; align-items:end; justify-content:space-between; flex-wrap:wrap; }
    .field { display:flex; flex-direction:column; gap:0.35rem; min-width:260px; flex:1; }
    label { font-size:0.85rem; color:#374151; }
    select { border:1px solid #e5e7eb; border-radius:12px; padding:0.6rem 0.7rem; outline:none; }
    select:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,0.12); }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:900; border-radius:12px; padding:0.6rem 0.9rem; cursor:pointer; }
    .btn:disabled { opacity:.6; cursor:not-allowed; }
    .info { margin-top:0.75rem; color:#065f46; background:#ecfdf5; border:1px solid #bbf7d0; padding:0.6rem 0.75rem; border-radius:10px; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.6fr 0.9fr 1fr 1.1fr; gap:0.75rem; padding:0.85rem 1rem; background:#f9fafb; font-weight:900; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.6fr 0.9fr 1fr 1.1fr; gap:0.75rem; padding:0.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .badge { display:inline-flex; align-items:center; padding:0.25rem 0.5rem; border-radius:999px; border:1px solid #e5e7eb; font-weight:900; font-size:0.78rem; }
    .badge.pending { background:#fef3c7; border-color:#fde68a; }
    .badge.approved { background:#dcfce7; border-color:#bbf7d0; }
    .badge.rejected { background:#fee2e2; border-color:#fecaca; }
    @media (max-width: 900px) { .thead, .trow { grid-template-columns: 1fr; } }
  `
  ]
})
export class DoctorAccessRequests {
  patients: AppUser[] = [];
  requests: AccessRequest[] = [];
  selectedPatientId = '';
  info = '';

  private doctor: AppUser | null = null;

  constructor(
    private readonly auth: AuthService,
    private readonly access: AccessRequestService,
    private readonly notifications: NotificationService
  ) {
    this.doctor = this.auth.getCurrentUser();
    this.patients = this.auth.listUsersByRole('PATIENT');
    this.refresh();
  }

  refresh(): void {
    if (!this.doctor) {
      this.requests = [];
      return;
    }
    this.requests = this.access.listForDoctor(this.doctor.id);
  }

  request(): void {
    this.info = '';
    if (!this.doctor || !this.selectedPatientId) return;
    const patient = this.patients.find((p) => p.id === this.selectedPatientId);
    if (!patient) return;

    const req = this.access.createRequest({
      doctorId: this.doctor.id,
      doctorName: this.doctor.name,
      patientId: patient.id,
      patientName: patient.name
    });

    this.notifications.create({
      userId: patient.id,
      type: 'ACCESS_REQUEST_CREATED',
      title: 'Doctor requested access',
      message: `${this.doctor.name} requested access to your medical history.`,
      meta: { requestId: req.id, doctorId: this.doctor.id }
    });

    this.info = 'Access request sent.';
    this.refresh();
  }
}
