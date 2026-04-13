import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Appointment, AppointmentService } from '../../../../core/services/appointment.service';
import { AuthService } from '../../../../core/services/auth.service';
import { PrescriptionService } from '../../../../core/services/prescription.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './appointment-list.html',
  styleUrl: './appointment-list.scss',
})
export class AppointmentList {

  filter: 'UPCOMING' | 'TODAY' | 'ALL' = 'UPCOMING';

  appointments: Appointment[] = [];
  private doctorId: string | null = null;

  constructor(
    private readonly apptService: AppointmentService,
    private readonly auth: AuthService,
    private readonly rx: PrescriptionService,
    private readonly notifications: NotificationService
  ) {
    const user = this.auth.getCurrentUser();
    this.doctorId = user?.id ?? null;
    this.refresh();
  }

  refresh(): void {
    if (!this.doctorId) {
      this.appointments = [];
      return;
    }
    this.appointments = this.apptService.listForDoctor(this.doctorId);
  }

  setFilter(filter: 'UPCOMING' | 'TODAY' | 'ALL'): void {
    this.filter = filter;
  }

  get filteredAppointments(): Appointment[] {
    const list = [...this.appointments].sort((a, b) => a.slotIso.localeCompare(b.slotIso));

    if (this.filter === 'ALL') return list;

    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    if (this.filter === 'TODAY') {
      return list.filter((a) => {
        const dt = new Date(a.slotIso);
        return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
      });
    }

    const startOfToday = new Date(y, m, d, 0, 0, 0, 0).getTime();
    return list.filter((a) => {
      const t = Date.parse(a.slotIso);
      return Number.isFinite(t) && t >= startOfToday;
    });
  }

  getEndIso(a: Appointment): string {
    if (a.endIso) return a.endIso;
    const ms = Date.parse(a.slotIso);
    if (!Number.isFinite(ms)) return a.slotIso;
    return new Date(ms + 60 * 60_000).toISOString();
  }

  isAfterEnd(a: Appointment): boolean {
    const endMs = Date.parse(this.getEndIso(a));
    return Number.isFinite(endMs) ? Date.now() >= endMs : false;
  }

  canOpenPrescription(a: Appointment): boolean {
    return a.status === 'ACCEPTED' && !this.isAfterEnd(a);
  }

  prescriptionActionLabel(a: Appointment): string {
    const pid = this.getPrescriptionId(a.id);
    return pid ? 'Update Prescription' : 'Create Prescription';
  }

  markCompleted(a: Appointment): void {
    this.apptService.updateStatus(a.id, 'COMPLETED');

    this.notifications.create({
      userId: a.patientId,
      type: 'APPOINTMENT_COMPLETED',
      title: 'Appointment completed',
      message: `${a.doctorName} marked your appointment as completed.`,
      meta: { appointmentId: a.id }
    });

    this.refresh();
  }

  getPrescriptionId(appointmentId: string): string | null {
    return this.rx.getByAppointmentId(appointmentId)?.id ?? null;
  }
}
