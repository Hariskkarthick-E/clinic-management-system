import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, AppNotification } from '../../../../core/services/notification.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-patient-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="head">
        <div>
          <h2>Notifications</h2>
          <p class="muted">Appointment updates, prescriptions, and access requests.</p>
        </div>
        <button type="button" class="btn secondary" (click)="markAllRead()" [disabled]="items.length===0">Mark all read</button>
      </div>

      <div class="card" *ngIf="items.length === 0">No notifications yet.</div>

      <div class="list" *ngIf="items.length > 0">
        <div class="item" *ngFor="let n of items" [class.unread]="!n.read">
          <div class="title">{{ n.title }}</div>
          <div class="msg">{{ n.message }}</div>
          <div class="meta">{{ n.createdAtIso | date:'medium' }}</div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .page { display:flex; flex-direction:column; gap:0.75rem; }
    h2 { margin:0; font-size:1.35rem; font-weight:900; color:#111827; }
    .muted { margin:0.25rem 0 0; color:#6b7280; }
    .head { display:flex; justify-content:space-between; align-items:end; gap:1rem; }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:900; border-radius:12px; padding:0.55rem 0.85rem; cursor:pointer; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    .btn:disabled { opacity:.6; cursor:not-allowed; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .list { display:flex; flex-direction:column; gap:0.6rem; }
    .item { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:0.85rem 1rem; }
    .item.unread { border-color:#bfdbfe; box-shadow:0 0 0 3px rgba(59,130,246,0.12); }
    .title { font-weight:900; color:#111827; }
    .msg { color:#374151; margin-top:0.25rem; }
    .meta { color:#6b7280; font-size:0.85rem; margin-top:0.35rem; }
    @media (max-width: 700px) { .head { flex-direction:column; align-items:flex-start; } }
  `
  ]
})
export class PatientNotifications {
  items: AppNotification[] = [];
  private userId: string | null = null;

  constructor(
    private readonly auth: AuthService,
    private readonly notifications: NotificationService
  ) {
    const user = this.auth.getCurrentUser();
    this.userId = user?.id ?? null;
    this.refresh();
  }

  refresh(): void {
    if (!this.userId) {
      this.items = [];
      return;
    }
    this.items = this.notifications.listForUser(this.userId);
  }

  markAllRead(): void {
    if (!this.userId) return;
    this.notifications.markAllRead(this.userId);
    this.refresh();
  }
}
