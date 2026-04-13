import { Component, OnInit } from '@angular/core';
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
      <div class="header-row">
        <div>
          <h2>My Prescriptions</h2>
          <p class="muted">View or download your digital prescriptions.</p>
        </div>
      </div>

      <div class="filters-card">
        <div class="filters-grid">
          <div class="field">
            <label>Search Diagnosis</label>
            <input type="text" placeholder="e.g. Fever, Headache..." [(ngModel)]="searchQuery" (keyup.enter)="apply()" />
          </div>
          <div class="field">
            <label>Date From</label>
            <input type="date" [(ngModel)]="from" (ngModelChange)="apply()" />
          </div>
          <div class="field">
            <label>Date To</label>
            <input type="date" [(ngModel)]="to" (ngModelChange)="apply()" />
          </div>
          <div class="field">
            <label>Select Doctor</label>
            <select [(ngModel)]="doctor" (ngModelChange)="apply()">
              <option value="">All Doctors</option>
              <option *ngFor="let d of doctors" [value]="d">{{ d }}</option>
            </select>
          </div>
          <div class="field">
            <label>Sort By</label>
            <select [(ngModel)]="sort" (ngModelChange)="apply()">
              <option value="latest">Latest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
          <div class="field action">
             <label>&nbsp;</label>
             <button class="btn search-btn" (click)="apply()">
               <i class="search-icon">🔍</i> Search Prescriptions
             </button>
          </div>
        </div>
      </div>

      <div class="loader" *ngIf="loading">
        <div class="spinner"></div>
        <p>Fetching your records...</p>
      </div>

      <div class="card empty-state" *ngIf="!loading && filtered.length === 0">
        <div class="empty-icon">📂</div>
        <h3>No prescriptions found</h3>
        <p>Try adjusting your search query or filters.</p>
        <button class="btn secondary" (click)="resetFilters()">Clear All Filters</button>
      </div>

      <div class="prescriptions-list" *ngIf="!loading && filtered.length > 0">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Issued Date</th>
                <th>Doctor</th>
                <th>Diagnosis</th>
                <th>Prescription ID</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of filtered">
                <td class="date-cell">
                  <span class="day">{{ p.createdAtIso | date:'dd' }}</span>
                  <div class="month-year">
                    <span>{{ p.createdAtIso | date:'MMM' }}</span>
                    <span class="muted-small">{{ p.createdAtIso | date:'yyyy' }}</span>
                  </div>
                </td>
                <td class="doctor-cell">
                  <div class="doctor-info">
                    <span class="doctor-name">{{ p.doctorName }}</span>
                    <span class="hospital-tag">{{ p.hospitalName }}</span>
                  </div>
                </td>
                <td>
                  <span class="diagnosis-badge">{{ p.diagnosis }}</span>
                </td>
                <td><code class="rx-id">#{{ p.id.split('-')[0] }}</code></td>
                <td class="text-right">
                  <a class="btn action-btn" [routerLink]="['/patient/prescriptions', p.id]">
                    View Details
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .page { display:flex; flex-direction:column; gap:1.5rem; padding: 0.5rem; }
    .header-row { display:flex; justify-content:space-between; align-items:center; }
    h2 { margin:0; font-size:1.75rem; font-weight:800; color:#1f2937; letter-spacing:-0.025em; }
    .muted { margin:4px 0 0; color:#6b7280; font-size:1rem; }
    
    .filters-card { background:#fff; border:1px solid #e5e7eb; border-radius:20px; padding:1.25rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .filters-grid { display:grid; grid-template-columns: 1.5fr 1fr 1fr 1.2fr 1fr auto; gap:1rem; align-items: flex-end; }
    .field { display:flex; flex-direction:column; gap:0.5rem; }
    .field label { font-size:0.85rem; font-weight:700; color:#4b5563; text-transform:uppercase; letter-spacing:0.025em; }
    input, select { border:1.5px solid #e5e7eb; border-radius:12px; padding:0.75rem 1rem; outline:none; transition: all 0.2s; font-size:0.95rem; background:#f9fafb; }
    input:focus, select:focus { border-color:#3b82f6; background:#fff; box-shadow:0 0 0 4px rgba(59,130,246,0.1); }
    
    .search-btn { background:#3b82f6; color:#fff; height: 3rem; display:flex; align-items:center; gap:0.5rem; padding: 0 1.5rem; }
    .search-btn:hover { background: #2563eb; transform: translateY(-1px); }
    
    .loader { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:4rem; gap:1rem; color:#6b7280; }
    .spinner { width:40px; height:40px; border:4px solid #f3f3f3; border-top:4px solid #3b82f6; border-radius:50%; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

    .empty-state { text-align:center; padding:4rem 2rem; background:#fff; border-radius:32px; border:2px dashed #e5e7eb; }
    .empty-icon { font-size:3rem; margin-bottom:1rem; }
    .empty-state h3 { font-size:1.5rem; margin:0 0 0.5rem; color:#1f2937; }
    .empty-state p { color:#6b7280; margin-bottom:1.5rem; }

    .table-container { background:#fff; border:1px solid #e5e7eb; border-radius:24px; overflow:hidden; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); }
    .data-table { width:100%; border-collapse:collapse; }
    .data-table th { text-align:left; background:#f9fafb; padding:1.25rem 1.5rem; color:#4b5563; font-size:0.85rem; text-transform:uppercase; font-weight:800; border-bottom:1px solid #e5e7eb; }
    .data-table td { padding:1.25rem 1.5rem; border-bottom:1px solid #f3f4f6; color:#374151; vertical-align:middle; }
    
    .date-cell { display:flex; align-items:center; gap:0.75rem; }
    .day { font-size:1.5rem; font-weight:900; color:#3b82f6; }
    .month-year { display:flex; flex-direction:column; line-height:1.1; }
    .month-year span { font-weight:800; text-transform:uppercase; font-size:0.85rem; }
    .muted-small { font-size:0.75rem; color:#9ca3af; }

    .doctor-info { display:flex; flex-direction:column; gap:0.25rem; }
    .doctor-name { font-weight:800; color:#111827; }
    .hospital-tag { font-size:0.75rem; background:#eff6ff; color:#1e40af; padding:2px 8px; border-radius:6px; display:inline-block; width:fit-content; }
    
    .diagnosis-badge { background:#f3f4f6; color:#4b5563; font-size:0.85rem; padding:4px 12px; border-radius:20px; font-weight:600; }
    .rx-id { background:#fff7ed; color:#9a3412; padding:4px 8px; border-radius:8px; font-family:monospace; font-weight:700; border:1px solid #ffedd5; }
    
    .btn { border:0; border-radius:12px; font-weight:700; cursor:pointer; font-size:0.95rem; transition: all 0.2s; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; }
    .action-btn { background:#fff; color:#3b82f6; border:1.5px solid #dbeafe; padding:0.6rem 1.25rem; }
    .action-btn:hover { background:#3b82f6; color:#fff; border-color:#3b82f6; }
    .btn.secondary { background:#f3f4f6; color:#4b5563; padding:0.75rem 1.5rem; }
    
    .text-right { text-align:right; }

    @media (max-width: 1200px) { 
      .filters-grid { grid-template-columns: 1fr 1fr; }
      .field.action { grid-column: span 2; }
    }
    @media (max-width: 768px) {
      .filters-grid { grid-template-columns: 1fr; }
      .field.action { grid-column: auto; }
      .data-table thead { display:none; }
      .data-table tr { display:flex; flex-direction:column; padding:1.5rem; gap:0.5rem; }
      .data-table td { padding:0; border:0; }
      .text-right { text-align:left; margin-top:0.5rem; }
    }
  `
  ]
})
export class PatientPrescriptions implements OnInit {
  all: Prescription[] = [];
  filtered: Prescription[] = [];
  doctors: string[] = [];
  loading = true;

  searchQuery = '';
  from = '';
  to = '';
  doctor = '';
  sort: 'latest' | 'oldest' = 'latest';

  constructor(
    private readonly auth: AuthService,
    private readonly rx: PrescriptionService
  ) {}

  async ngOnInit(): Promise<void> {
    const user = this.auth.getCurrentUser();
    if (user) {
      // Use the async loader to ensure data is fetched before we proceed
      this.all = await this.rx.loadForPatient(user.id);
    }
    this.loading = false;
    this.doctors = Array.from(new Set(this.all.map((p) => p.doctorName))).sort((a, b) => a.localeCompare(b));
    this.apply();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.from = '';
    this.to = '';
    this.doctor = '';
    this.sort = 'latest';
    this.apply();
  }

  apply(): void {
    const fromTime = this.from ? new Date(this.from).getTime() : null;
    const toTime = this.to ? new Date(this.to + 'T23:59:59').getTime() : null;

    let list = this.all.filter((p) => {
      const pTime = new Date(p.createdAtIso).getTime();
      
      const matchSearch = !this.searchQuery || 
        p.diagnosis.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        p.doctorName.toLowerCase().includes(this.searchQuery.toLowerCase());

      const matchDateFrom = fromTime == null || pTime >= fromTime;
      const matchDateTo = toTime == null || pTime <= toTime;
      const matchDoctor = !this.doctor || p.doctorName === this.doctor;

      return matchSearch && matchDateFrom && matchDateTo && matchDoctor;
    });

    list = [...list].sort((a, b) => {
      return this.sort === 'latest'
        ? b.createdAtIso.localeCompare(a.createdAtIso)
        : a.createdAtIso.localeCompare(b.createdAtIso);
    });

    this.filtered = list;
  }
}
