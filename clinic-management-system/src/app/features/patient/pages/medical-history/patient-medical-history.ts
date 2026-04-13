import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, AppUser } from '../../../../core/services/auth.service';
import { AccessRequest, AccessRequestService, AccessScope } from '../../../../core/services/access-request.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-patient-medical-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h2>Medical History</h2>
      <p class="muted">Your records are private by default. Approve access requests to share history.</p>

      <div class="card">
        <div class="rules-title">Privacy rules</div>
        <div class="rules">
          <div>- You always have full access to your own records.</div>
          <div>- Doctors can see prescriptions created by themselves.</div>
          <div>- For broader history, doctors must request access and you approve.</div>
        </div>
      </div>

      <div class="table" *ngIf="requests.length > 0">
        <div class="thead">
          <div>Doctor</div>
          <div>Status</div>
          <div>Scope</div>
          <div>Actions</div>
        </div>
        <div class="trow" *ngFor="let r of requests">
          <div>
            <div class="strong">{{ r.doctorName }}</div>
            <div class="muted2">{{ r.createdAtIso | date:'medium' }}</div>
          </div>
          <div>
            <span class="badge" [class.pending]="r.status==='PENDING'" [class.approved]="r.status==='APPROVED'" [class.rejected]="r.status==='REJECTED'">
              {{ r.status }}
            </span>
          </div>
          <div class="muted2">{{ r.approvedScope || '-' }}</div>
          <div class="actions">
            <ng-container *ngIf="r.status==='PENDING'">
              <button type="button" class="btn secondary" (click)="approve(r,'THIS_DOCTOR')">Approve this doctor</button>
              <button type="button" class="btn secondary" (click)="approve(r,'ALL_DOCTORS')">Approve all doctors</button>
              <button type="button" class="btn danger" (click)="reject(r)">Reject</button>
            </ng-container>
            <span *ngIf="r.status!=='PENDING'" class="muted2">No actions</span>
          </div>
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
    .rules-title { font-weight:900; color:#111827; margin-bottom:0.4rem; }
    .rules { color:#374151; display:flex; flex-direction:column; gap:0.25rem; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.6fr 0.9fr 1fr 1.8fr; gap:0.75rem; padding:0.85rem 1rem; background:#f9fafb; font-weight:900; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.6fr 0.9fr 1fr 1.8fr; gap:0.75rem; padding:0.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .badge { display:inline-flex; align-items:center; padding:0.25rem 0.5rem; border-radius:999px; border:1px solid #e5e7eb; font-weight:900; font-size:0.78rem; }
    .badge.pending { background:#fef3c7; border-color:#fde68a; }
    .badge.approved { background:#dcfce7; border-color:#bbf7d0; }
    .badge.rejected { background:#fee2e2; border-color:#fecaca; }
    .actions { display:flex; justify-content:flex-end; gap:0.5rem; flex-wrap:wrap; }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:900; border-radius:12px; padding:0.5rem 0.75rem; cursor:pointer; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    .btn.danger { background:#dc2626; }
    @media (max-width: 900px) { .thead, .trow { grid-template-columns: 1fr; } .actions { justify-content:flex-start; } }
  `
  ]
})
export class PatientMedicalHistory {
  requests: AccessRequest[] = [];
  private patient: AppUser | null = null;

  constructor(
    private readonly auth: AuthService,
    private readonly access: AccessRequestService,
    private readonly notifications: NotificationService
  ) {
    this.patient = this.auth.getCurrentUser();
    this.refresh();
  }

  refresh(): void {
    if (!this.patient) {
      this.requests = [];
      return;
    }
    this.requests = this.access.listForPatient(this.patient.id);
  }

  approve(r: AccessRequest, scope: AccessScope): void {
    const updated = this.access.approve(r.id, scope);
    if (updated) {
      this.notifications.create({
        userId: updated.doctorId,
        type: 'ACCESS_REQUEST_APPROVED',
        title: 'Access approved',
        message: `${updated.patientName} approved access (${scope}).`,
        meta: { requestId: updated.id, patientId: updated.patientId, scope }
      });
    }
    this.refresh();
  }

  reject(r: AccessRequest): void {
    const updated = this.access.reject(r.id);
    if (updated) {
      this.notifications.create({
        userId: updated.doctorId,
        type: 'ACCESS_REQUEST_REJECTED',
        title: 'Access rejected',
        message: `${updated.patientName} rejected your access request.`,
        meta: { requestId: updated.id, patientId: updated.patientId }
      });
    }
    this.refresh();
  }
}
