import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
      <div class="header-row">
        <h2>Appointment Requests</h2>
        <span class="badge" *ngIf="requests.length > 0">{{ requests.length }} Pending</span>
      </div>
      <p class="muted">Manage incoming appointment requests from your patients.</p>

      <div class="loader-container" *ngIf="loading">
        <div class="spinner"></div>
        <span>Loading requests...</span>
      </div>

      <div class="card empty-state" *ngIf="!loading && requests.length === 0">
        <div class="empty-icon">🎉</div>
        <h3>All caught up!</h3>
        <p>No new appointment requests at the moment.</p>
        <button class="btn secondary" (click)="refresh()">Refresh</button>
      </div>

      <div class="requests-grid" *ngIf="!loading && requests.length > 0">
        <div class="request-card" *ngFor="let a of requests">
          <div class="card-header">
            <div class="patient-profile">
              <div class="avatar">{{ a.patientName.charAt(0) }}</div>
              <div>
                <div class="name">{{ a.patientName }}</div>
                <div class="location">{{ a.city }}</div>
              </div>
            </div>
            <div class="status-tag">PENDING</div>
          </div>
          
          <div class="card-body">
            <div class="info-row">
              <span class="label">Service:</span>
              <span class="value">{{ a.serviceName }}</span>
            </div>
            <div class="info-row">
              <span class="label">Schedule:</span>
              <span class="value highlight">{{ a.slotIso | date: 'EEEE, MMMM d, y, h:mm a' }}</span>
            </div>
          </div>

          <div class="card-footer">
            <button class="btn accept" (click)="accept(a)" [disabled]="processingId === a.id">
              {{ processingId === a.id ? 'Processing...' : 'Approve' }}
            </button>
            <button class="btn reject" (click)="reject(a)" [disabled]="processingId === a.id">
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .page { display:flex; flex-direction:column; gap:1.25rem; }
    .header-row { display:flex; align-items:center; gap:1rem; }
    h2 { margin:0; font-size:1.5rem; font-weight:800; color:#111827; }
    .badge { background:#eff6ff; color:#2563eb; font-weight:700; font-size:0.75rem; padding:4px 12px; border-radius:20px; border:1px solid #dbeafe; }
    .muted { margin:0; color:#6b7280; font-size:1rem; }

    .loader-container { display:flex; flex-direction:column; align-items:center; padding:4rem; gap:1rem; color:#6b7280; }
    .spinner { width:32px; height:32px; border:3px solid #f3f3f3; border-top:3px solid #3b82f6; border-radius:50%; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

    .empty-state { text-align:center; padding:4rem 2rem; background:#fff; border:1px solid #e5e7eb; border-radius:32px; }
    .empty-icon { font-size:2.5rem; margin-bottom:1rem; }
    .empty-state h3 { margin:0 0 0.5rem; color:#111827; }

    .requests-grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap:1.5rem; }
    .request-card { background:#fff; border:1px solid #e5e7eb; border-radius:24px; overflow:hidden; transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .request-card:hover { transform: translateY(-4px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }

    .card-header { padding:1.25rem; display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #f3f4f6; }
    .patient-profile { display:flex; gap:0.85rem; align-items:center; }
    .avatar { width:44px; height:44px; background:#f3f4f6; border-radius:12px; display:flex; align-items:center; justify-content:center; font-weight:800; color:#4b5563; font-size:1.2rem; }
    .name { font-weight:800; color:#111827; font-size:1.05rem; }
    .location { font-size:0.85rem; color:#6b7280; }
    .status-tag { font-size:0.7rem; font-weight:800; background:#fff7ed; color:#9a3412; padding:2px 8px; border-radius:6px; }

    .card-body { padding:1.25rem; display:flex; flex-direction:column; gap:0.75rem; }
    .info-row { display:flex; flex-direction:column; gap:0.25rem; }
    .label { font-size:0.75rem; font-weight:700; color:#9ca3af; text-transform:uppercase; }
    .value { font-weight:600; color:#374151; }
    .highlight { color:#2563eb; }

    .card-footer { padding:1rem 1.25rem; background:#f9fafb; display:grid; grid-template-columns: 1fr 1fr; gap:0.75rem; }
    .btn { border:0; border-radius:12px; font-weight:800; padding:0.75rem; cursor:pointer; font-size:0.95rem; transition:all 0.2s; }
    .btn.accept { background:#2563eb; color:#fff; }
    .btn.accept:hover { background:#1d4ed8; }
    .btn.reject { background:#fff; color:#dc2626; border:1px solid #fecaca; }
    .btn.reject:hover { background:#fef2f2; }
    .btn:disabled { opacity:0.5; cursor:not-allowed; }
    .btn.secondary { background:#fff; border:1px solid #e5e7eb; color:#4b5563; align-self:center; width:fit-content; padding: 0.5rem 1.5rem;}
  `
  ]
})
export class DoctorRequests implements OnInit {
  requests: Appointment[] = [];
  loading = true;
  processingId: string | null = null;
  private doctorId: string | null = null;

  constructor(
    private readonly apptService: AppointmentService,
    private readonly auth: AuthService,
    private readonly notifications: NotificationService,
    private readonly cdr: ChangeDetectorRef 
  ) {}

  async ngOnInit(): Promise<void> {
    const user = this.auth.getCurrentUser();
    this.doctorId = user?.id ?? null;
    await this.refresh();
  }

  async refresh(): Promise<void> {
    console.log('🔄 DoctorRequests: Refreshing data for Doctor ID:', this.doctorId);
    this.loading = true;

    // Failsafe: Force stop loading after 10 seconds if network hangs
    const timeout = setTimeout(() => {
      if (this.loading) {
        console.warn('⚠️ DoctorRequests: Refresh timed out after 10s');
        this.loading = false;
      }
    }, 10000);

    try {
      if (!this.doctorId) {
        console.warn('⚠️ DoctorRequests: No doctor ID found in session');
        this.requests = [];
      } else {
        const data = await this.apptService.loadDoctorRequests();
        console.log('✅ DoctorRequests: Data received:', data);
        this.requests = data.filter(a => a.status === 'REQUESTED');
      }
    } catch (err) {
      console.error('❌ DoctorRequests: Error in refresh:', err);
      this.requests = [];
    } finally {
      clearTimeout(timeout);
      this.loading = false;
      this.cdr.detectChanges(); // Force Angular to repaint the screen NOW
      console.log('🏁 DoctorRequests: Loading finished. Total requests shown:', this.requests.length);
    }
  }

  async accept(a: Appointment): Promise<void> {
    this.processingId = a.id;
    try {
      this.apptService.updateStatus(a.id, 'ACCEPTED');

      this.notifications.create({
        userId: a.patientId,
        type: 'APPOINTMENT_ACCEPTED',
        title: 'Appointment accepted',
        message: `${a.doctorName} accepted your appointment for ${a.serviceName}.`,
        meta: { appointmentId: a.id }
      });

      await this.refresh();
    } finally {
      this.processingId = null;
    }
  }

  async reject(a: Appointment): Promise<void> {
    this.processingId = a.id;
    try {
      this.apptService.updateStatus(a.id, 'REJECTED');

      this.notifications.create({
        userId: a.patientId,
        type: 'APPOINTMENT_REJECTED',
        title: 'Appointment rejected',
        message: `${a.doctorName} rejected your appointment for ${a.serviceName}.`,
        meta: { appointmentId: a.id }
      });

      await this.refresh();
    } finally {
      this.processingId = null;
    }
  }
}
