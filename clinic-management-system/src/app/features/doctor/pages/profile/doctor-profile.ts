import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppUser, AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-doctor-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h2>Profile</h2>
      <div class="card" *ngIf="user as u">
        <div class="row"><span class="k">Name</span><span class="v">{{ u.name }}</span></div>
        <div class="row"><span class="k">Email</span><span class="v">{{ u.email }}</span></div>
        <div class="row"><span class="k">Phone</span><span class="v">{{ u.phone }}</span></div>
        <div class="row"><span class="k">Role</span><span class="v">{{ u.role }}</span></div>
        <div class="row" *ngIf="u.specialization"><span class="k">Specialization</span><span class="v">{{ u.specialization }}</span></div>
        <div class="row" *ngIf="u.fee != null"><span class="k">Consultation fee</span><span class="v">₹{{ u.fee }}</span></div>
        <div class="row" *ngIf="u.clinicAddress"><span class="k">Clinic address</span><span class="v">{{ u.clinicAddress }}</span></div>
        <div class="row" *ngIf="u.workingHoursStart && u.workingHoursEnd"><span class="k">Working hours</span><span class="v">{{ u.workingHoursStart }} - {{ u.workingHoursEnd }}</span></div>
        <div class="row" *ngIf="u.slotIntervalMinutes"><span class="k">Slot interval</span><span class="v">{{ u.slotIntervalMinutes }} mins</span></div>
      </div>
    </div>
  `,
  styles: [
    `
    .page { display: flex; flex-direction: column; gap: .75rem; }
    h2 { margin: 0; font-size: 1.35rem; font-weight: 800; color: #111827; }
    .card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:1rem; }
    .row { display:flex; justify-content:space-between; gap:1rem; padding:.45rem 0; }
    .k { color:#6b7280; }
    .v { font-weight:700; color:#111827; text-align:right; }
  `
  ]
})
export class DoctorProfile {
  user: AppUser | null = null;

  constructor(private readonly auth: AuthService) {
    this.user = this.auth.getCurrentUser();
  }
}
