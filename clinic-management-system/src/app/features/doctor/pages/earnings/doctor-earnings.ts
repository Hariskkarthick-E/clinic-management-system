import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Appointment, AppointmentService } from '../../../../core/services/appointment.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-doctor-earnings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="head">
        <div>
          <h2>Earnings</h2>
          <p class="muted">Summary of completed consultations and revenue.</p>
        </div>
        <button type="button" class="btn secondary" (click)="exportCsv()">Export CSV</button>
      </div>

      <div class="card filters">
        <div class="field">
          <label>From</label>
          <input type="date" [(ngModel)]="from" (ngModelChange)="apply()" />
        </div>
        <div class="field">
          <label>To</label>
          <input type="date" [(ngModel)]="to" (ngModelChange)="apply()" />
        </div>
        <div class="field">
          <label>Fee per visit</label>
          <input type="number" min="0" [(ngModel)]="fee" (ngModelChange)="apply()" />
        </div>
        <div class="field right">
          <button type="button" class="btn" (click)="clearFilters()">Clear</button>
        </div>
      </div>

      <div class="kpis">
        <div class="kpi">
          <div class="k">Total revenue</div>
          <div class="v">₹{{ totalRevenue | number:'1.0-0' }}</div>
        </div>
        <div class="kpi">
          <div class="k">Completed</div>
          <div class="v">{{ completedCount }}</div>
        </div>
        <div class="kpi">
          <div class="k">Accepted (upcoming)</div>
          <div class="v">{{ acceptedCount }}</div>
        </div>
        <div class="kpi">
          <div class="k">Avg/day (completed)</div>
          <div class="v">{{ avgPerDay | number:'1.0-1' }}</div>
        </div>
      </div>

      <div class="table" *ngIf="rows.length > 0">
        <div class="thead">
          <div>Date</div>
          <div>Patient</div>
          <div>Service</div>
          <div>Status</div>
          <div class="right">Amount</div>
        </div>
        <div class="trow" *ngFor="let r of rows">
          <div>{{ r.slotIso | date:'mediumDate' }} · {{ r.slotIso | date:'shortTime' }}</div>
          <div class="strong">{{ r.patientName }}</div>
          <div>{{ r.serviceName }}</div>
          <div>
            <span class="pill" [class.ok]="r.status==='COMPLETED'" [class.warn]="r.status==='ACCEPTED'">
              {{ r.status }}
            </span>
          </div>
          <div class="right">₹{{ amountFor(r) | number:'1.0-0' }}</div>
        </div>
      </div>

      <div class="card" *ngIf="rows.length === 0">No earnings data for the selected filters.</div>
    </div>
  `,
  styles: [
    `
    .page { display:flex; flex-direction:column; gap:.85rem; }
    .head { display:flex; justify-content:space-between; align-items:end; gap:1rem; }
    h2 { margin:0; font-size:1.35rem; font-weight:900; color:#111827; }
    .muted { margin:.25rem 0 0; color:#6b7280; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .filters { display:grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap:.75rem; align-items:end; }
    .field { display:flex; flex-direction:column; gap:.35rem; }
    label { font-size:.82rem; font-weight:800; color:#374151; }
    input { border:1px solid #e5e7eb; border-radius:12px; padding:.6rem .75rem; outline:none; }
    input:focus { border-color:#10b981; box-shadow:0 0 0 3px rgba(16,185,129,.15); }
    .right { display:flex; justify-content:flex-end; }
    .kpis { display:grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap:.75rem; }
    .kpi { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .k { font-size:.82rem; color:#6b7280; font-weight:800; }
    .v { font-size:1.35rem; color:#111827; font-weight:900; margin-top:.15rem; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.6fr 1.2fr 1.4fr .9fr .7fr; gap:.75rem; padding:.85rem 1rem; background:#f9fafb; font-weight:900; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.6fr 1.2fr 1.4fr .9fr .7fr; gap:.75rem; padding:.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .strong { font-weight:900; color:#111827; }
    .pill { display:inline-flex; padding:.25rem .55rem; border-radius:999px; font-weight:900; font-size:.75rem; border:1px solid #e5e7eb; color:#111827; background:#fff; }
    .pill.ok { border-color: rgba(16,185,129,.35); background: rgba(16,185,129,.12); color:#065f46; }
    .pill.warn { border-color: rgba(245,158,11,.35); background: rgba(245,158,11,.12); color:#92400e; }
    .btn { border:0; background:#10b981; color:#fff; font-weight:900; border-radius:12px; padding:.55rem .85rem; cursor:pointer; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    .btn:hover { filter:brightness(.98); }
    .btn.secondary:hover { border-color:#cbd5e1; }
    @media (max-width: 980px) { .filters { grid-template-columns: 1fr 1fr; } .kpis { grid-template-columns: 1fr 1fr; } .thead, .trow { grid-template-columns: 1fr; } .right { justify-content:flex-start; } }
  `
  ]
})
export class DoctorEarnings {
  from = '';
  to = '';
  fee = 0;

  rows: Appointment[] = [];
  completedCount = 0;
  acceptedCount = 0;
  totalRevenue = 0;
  avgPerDay = 0;

  private doctorId: string | null = null;

  constructor(
    private readonly auth: AuthService,
    private readonly appts: AppointmentService
  ) {
    const user = this.auth.getCurrentUser();
    this.doctorId = user?.id ?? null;
    this.fee = Math.max(0, Number(user?.fee ?? 0));
    this.apply();
  }

  clearFilters(): void {
    this.from = '';
    this.to = '';
    this.apply();
  }

  apply(): void {
    if (!this.doctorId) {
      this.rows = [];
      this.recompute();
      return;
    }

    const all = this.appts
      .listForDoctor(this.doctorId)
      .slice()
      .sort((a, b) => b.slotIso.localeCompare(a.slotIso));

    const fromDt = this.parseDate(this.from);
    const toDt = this.parseDate(this.to, true);

    this.rows = all.filter((a) => {
      if (a.status !== 'COMPLETED' && a.status !== 'ACCEPTED') return false;
      const dt = new Date(a.slotIso);
      if (fromDt && dt < fromDt) return false;
      if (toDt && dt > toDt) return false;
      return true;
    });

    this.recompute();
  }

  amountFor(a: Appointment): number {
    if (a.status !== 'COMPLETED') return 0;
    return Math.max(0, Number(this.fee || 0));
  }

  exportCsv(): void {
    const header = ['Date', 'Time', 'Patient', 'Service', 'Status', 'Amount'];
    const lines = [header.join(',')];

    for (const a of this.rows) {
      const dt = new Date(a.slotIso);
      lines.push(
        [
          dt.toLocaleDateString(),
          dt.toLocaleTimeString(),
          this.csv(a.patientName),
          this.csv(a.serviceName),
          a.status,
          String(this.amountFor(a))
        ].join(',')
      );
    }

    const csv = lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `earnings_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();

    URL.revokeObjectURL(url);
  }

  private recompute(): void {
    const completed = this.rows.filter((r) => r.status === 'COMPLETED');
    const accepted = this.rows.filter((r) => r.status === 'ACCEPTED');
    this.completedCount = completed.length;
    this.acceptedCount = accepted.length;
    this.totalRevenue = completed.reduce((sum, a) => sum + this.amountFor(a), 0);

    const days = new Set(completed.map((a) => new Date(a.slotIso).toISOString().slice(0, 10)));
    const dayCount = Math.max(1, days.size);
    this.avgPerDay = completed.length / dayCount;
  }

  private parseDate(v: string, endOfDay = false): Date | null {
    if (!v) return null;
    const dt = new Date(v);
    if (Number.isNaN(dt.getTime())) return null;
    if (endOfDay) dt.setHours(23, 59, 59, 999);
    return dt;
  }

  private csv(v: string): string {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replaceAll('"', '""')}"`;
    }
    return s;
  }
}
