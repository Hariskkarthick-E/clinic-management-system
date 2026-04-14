import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { AuthService } from '../../../core/services/auth.service';
import { CityService } from '../../../core/services/city.service';
import { MockDataService, DoctorDirectoryItem, MedicalService } from '../../../core/services/mock-data.service';
import { AppointmentService } from '../../../core/services/appointment.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule],
  templateUrl: './book-appointment.html',
  styleUrl: './book-appointment.scss'
})
export class BookAppointment implements OnInit {
  doctor: DoctorDirectoryItem | null = null;
  services: MedicalService[] = [];

  serviceId = '';
  slotIso = '';

  slots: Array<{ label: string; iso: string }> = [];
  error = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly city: CityService,
    private readonly mock: MockDataService,
    private readonly appts: AppointmentService,
    private readonly notifications: NotificationService
  ) { }

  ngOnInit(): void {
    const city = this.city.getSelectedCity();
    const user = this.auth.getCurrentUser();

    if (!city || !user) return;

    const doctorId = this.route.snapshot.paramMap.get('doctorId');
    if (!doctorId) return;

    this.doctor = this.mock.getDoctors(city).find((d) => d.id === doctorId) ?? null;
    if (city) {
      this.mock.preloadServices(city).then(list => {
        this.services = list;
        this.serviceId = this.services[0]?.id ?? '';
      });
    }

    this.slots = this.buildSlots();
    this.slotIso = this.slots[0]?.iso ?? '';
  }

  submit(): void {
    this.error = '';

    const city = this.city.getSelectedCity();
    const user = this.auth.getCurrentUser();

    if (!city || !user || !this.doctor) {
      this.error = 'Missing required information.';
      return;
    }

    const service = this.services.find((s) => s.id === this.serviceId);
    if (!service) {
      this.error = 'Please select a service.';
      return;
    }

    if (!this.slotIso) {
      this.error = 'Please select a slot.';
      return;
    }

    const endIso = this.computeEndIso(this.slotIso, 60);
    try {
      this.appts.createRequest({
        city,
        patientId: user.id,
        patientName: user.name,
        doctorId: this.doctor.id,
        doctorName: this.doctor.name,
        hospitalName: this.doctor.hospitalName,
        specialization: this.doctor.specialization,
        serviceId: service.id,
        serviceName: service.name,
        slotIso: this.slotIso,
        endIso
      }).subscribe({
        next: () => {
          this.notifications.create({
            userId: this.doctor!.id,
            type: 'APPOINTMENT_REQUESTED',
            title: 'New appointment request',
            message: `${user.name} requested ${service.name} on ${new Date(this.slotIso).toLocaleString()}.`,
            meta: { patientId: user.id, doctorId: this.doctor!.id }
          });
          void this.router.navigateByUrl('/patient/appointments');
        },
        error: (err) => {
          this.error = err?.error?.message ?? 'Unable to book this slot. Please try again.';
          this.slots = this.buildSlots();
          this.slotIso = this.slots[0]?.iso ?? '';
        }
      });
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Unable to book this slot.';
      this.slots = this.buildSlots();
      this.slotIso = this.slots[0]?.iso ?? '';
    }
  }

  private buildSlots(): Array<{ label: string; iso: string }> {
    // simple mock slots: tomorrow and day-after, 10:00/11:00/12:00 and 16:00/17:00
    const res: Array<{ label: string; iso: string }> = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);

    const days = [1, 2, 3];
    const hours = [10, 11, 12, 16, 17];

    for (const d of days) {
      for (const h of hours) {
        const dt = new Date(base);
        dt.setDate(base.getDate() + d);
        dt.setHours(h, 0, 0, 0);
        if (this.doctor && this.appts.isSlotLocked(this.doctor.id, dt.toISOString())) continue;
        res.push({
          iso: dt.toISOString(),
          label: dt.toLocaleString(undefined, {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
          })
        });
      }
    }

    return res;
  }

  private computeEndIso(startIso: string, minutes: number): string {
    const ms = Date.parse(startIso);
    if (!Number.isFinite(ms)) return startIso;
    return new Date(ms + minutes * 60_000).toISOString();
  }
}
