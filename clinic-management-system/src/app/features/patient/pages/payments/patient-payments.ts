import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Appointment, AppointmentService } from '../../../../core/services/appointment.service';
import { AuthService } from '../../../../core/services/auth.service';
import { CityService } from '../../../../core/services/city.service';
import { MockDataService } from '../../../../core/services/mock-data.service';

@Component({
  selector: 'app-patient-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="head">
        <div>
          <h2>Payments</h2>
          <p class="muted">Track your consultation invoices and payment status.</p>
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
          <label>Status</label>
          <select [(ngModel)]="status" (ngModelChange)="apply()">
            <option value="">All</option>
            <option value="DUE">Due</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
        <div class="field right">
          <button type="button" class="btn" (click)="clearFilters()">Clear</button>
        </div>
      </div>

      <div class="kpis">
        <div class="kpi">
          <div class="k">Total due</div>
          <div class="v">₹{{ dueTotal | number:'1.0-0' }}</div>
        </div>
        <div class="kpi">
          <div class="k">Total paid</div>
          <div class="v">₹{{ paidTotal | number:'1.0-0' }}</div>
        </div>
        <div class="kpi">
          <div class="k">Invoices</div>
          <div class="v">{{ rows.length }}</div>
        </div>
        <div class="kpi">
          <div class="k">Last invoice</div>
          <div class="v">{{ lastInvoiceDate || '—' }}</div>
        </div>
      </div>

      <div class="table" *ngIf="rows.length > 0">
        <div class="thead">
          <div>Date</div>
          <div>Doctor</div>
          <div>Service</div>
          <div>Status</div>
          <div class="right">Amount</div>
        </div>
        <div class="trow" *ngFor="let r of rows">
          <div>{{ r.slotIso | date:'mediumDate' }} · {{ r.slotIso | date:'shortTime' }}</div>
          <div class="strong">{{ r.doctorName }}</div>
          <div>{{ r.serviceName }}</div>
          <div>
            <span class="pill" [class.ok]="paymentStatus(r)==='PAID'" [class.warn]="paymentStatus(r)==='DUE'" [class.muted]="paymentStatus(r)==='PENDING'" [class.bad]="paymentStatus(r)==='CANCELLED'">
              {{ paymentStatus(r) }}
            </span>
          </div>
          <div class="right">₹{{ amountFor(r) | number:'1.0-0' }}</div>
        </div>
      </div>

      <div class="card" *ngIf="rows.length === 0">No payments found for the selected filters.</div>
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
    input, select { border:1px solid #e5e7eb; border-radius:12px; padding:.6rem .75rem; outline:none; background:#fff; }
    input:focus, select:focus { border-color:#2563eb; box-shadow:0 0 0 3px rgba(37,99,235,.15); }
    .right { display:flex; justify-content:flex-end; }
    .kpis { display:grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap:.75rem; }
    .kpi { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .k { font-size:.82rem; color:#6b7280; font-weight:800; }
    .v { font-size:1.35rem; color:#111827; font-weight:900; margin-top:.15rem; }
    .table { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; }
    .thead { display:grid; grid-template-columns: 1.6fr 1.3fr 1.4fr .9fr .7fr; gap:.75rem; padding:.85rem 1rem; background:#f9fafb; font-weight:900; color:#111827; }
    .trow { display:grid; grid-template-columns: 1.6fr 1.3fr 1.4fr .9fr .7fr; gap:.75rem; padding:.85rem 1rem; border-top:1px solid #f1f5f9; align-items:center; }
    .strong { font-weight:900; color:#111827; }
    .pill { display:inline-flex; padding:.25rem .55rem; border-radius:999px; font-weight:900; font-size:.75rem; border:1px solid #e5e7eb; color:#111827; background:#fff; }
    .pill.ok { border-color: rgba(16,185,129,.35); background: rgba(16,185,129,.12); color:#065f46; }
    .pill.warn { border-color: rgba(245,158,11,.35); background: rgba(245,158,11,.12); color:#92400e; }
    .pill.muted { border-color: rgba(107,114,128,.35); background: rgba(107,114,128,.10); color:#374151; }
    .pill.bad { border-color: rgba(239,68,68,.35); background: rgba(239,68,68,.10); color:#7f1d1d; }
    .btn { border:0; background:#2563eb; color:#fff; font-weight:900; border-radius:12px; padding:.55rem .85rem; cursor:pointer; }
    .btn.secondary { background:#fff; color:#111827; border:1px solid #e5e7eb; }
    .btn:hover { filter:brightness(.98); }
    .btn.secondary:hover { border-color:#cbd5e1; }
    @media (max-width: 980px) { .filters { grid-template-columns: 1fr 1fr; } .kpis { grid-template-columns: 1fr 1fr; } .thead, .trow { grid-template-columns: 1fr; } .right { justify-content:flex-start; } }
  `
  ]
})
export class PatientPayments {
  from = '';
  to = '';
  status: '' | 'DUE' | 'PAID' | 'PENDING' | 'CANCELLED' = '';

  rows: Appointment[] = [];
  dueTotal = 0;
  paidTotal = 0;
  lastInvoiceDate = '';

  private patientId: string | null = null;

  constructor(
    private readonly auth: AuthService,
    private readonly city: CityService,
    private readonly mock: MockDataService,
    private readonly appts: AppointmentService
  ) {
    this.patientId = this.auth.getCurrentUser()?.id ?? null;
    this.apply();
  }

  clearFilters(): void {
    this.from = '';
    this.to = '';
    this.status = '';
    this.apply();
  }

  apply(): void {
    if (!this.patientId) {
      this.rows = [];
      this.recompute();
      return;
    }

    const all = this.appts
      .listForPatient(this.patientId)
      .slice()
      .sort((a, b) => b.slotIso.localeCompare(a.slotIso));

    const fromDt = this.parseDate(this.from);
    const toDt = this.parseDate(this.to, true);

    this.rows = all.filter((a) => {
      const dt = new Date(a.slotIso);
      if (fromDt && dt < fromDt) return false;
      if (toDt && dt > toDt) return false;

      const ps = this.paymentStatus(a);
      if (this.status && ps !== this.status) return false;
      return true;
    });

    this.recompute();
  }

  paymentStatus(a: Appointment): 'DUE' | 'PAID' | 'PENDING' | 'CANCELLED' {
    if (a.status === 'ACCEPTED') return 'DUE';
    if (a.status === 'COMPLETED') return 'PAID';
    if (a.status === 'REQUESTED') return 'PENDING';
    return 'CANCELLED';
  }

  amountFor(a: Appointment): number {
    if (a.status === 'REJECTED') return 0;

    const doctor = this.mock.getDoctors(a.city).find((d) => d.id === a.doctorId);
    const fee = Math.max(0, Number(doctor?.fee ?? 0));
    return fee;
  }

  exportCsv(): void {
    const header = ['Date', 'Time', 'Doctor', 'Service', 'AppointmentStatus', 'PaymentStatus', 'Amount'];
    const lines = [header.join(',')];

    for (const a of this.rows) {
      const dt = new Date(a.slotIso);
      lines.push(
        [
          dt.toLocaleDateString(),
          dt.toLocaleTimeString(),
          this.csv(a.doctorName),
          this.csv(a.serviceName),
          a.status,
          this.paymentStatus(a),
          String(this.amountFor(a))
        ].join(',')
      );
    }

    const csv = lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `payments_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();

    URL.revokeObjectURL(url);
  }

  private recompute(): void {
    const due = this.rows.filter((r) => this.paymentStatus(r) === 'DUE');
    const paid = this.rows.filter((r) => this.paymentStatus(r) === 'PAID');
    this.dueTotal = due.reduce((sum, a) => sum + this.amountFor(a), 0);
    this.paidTotal = paid.reduce((sum, a) => sum + this.amountFor(a), 0);

    const top = this.rows[0];
    this.lastInvoiceDate = top ? new Date(top.slotIso).toLocaleDateString() : '';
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
