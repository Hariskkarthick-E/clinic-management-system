import { Routes } from '@angular/router';
import { AppointmentList } from './features/doctor/appointment/appointment-list/appointment-list';
import { Login } from './features/auth/login/login';
import { RegisterPatient } from './features/auth/register-patient/register-patient';
import { RegisterDoctor } from './features/auth/register-doctor/register-doctor';
import { AuthGuard } from './core/guards/auth.guard';
import { CityGuard } from './core/guards/city.guard';
import { SelectCity } from './features/city/select-city/select-city';
import { RoleGuard } from './core/guards/role.guard';
import { HomeRedirect } from './features/home/home-redirect/home-redirect';
import { PatientLayout } from './features/patient/patient-layout/patient-layout';
import { SearchDoctors } from './features/patient/search-doctors/search-doctors';
import { BookAppointment } from './features/patient/book-appointment/book-appointment';
import { DoctorLayout } from './features/doctor/doctor-layout/doctor-layout';
import { PatientAppointments } from './features/patient/pages/appointments/patient-appointments';
import { PatientMedicalHistory } from './features/patient/pages/medical-history/patient-medical-history';
import { PatientPrescriptions } from './features/patient/pages/prescriptions/patient-prescriptions';
import { PatientPrescriptionView } from './features/patient/pages/prescriptions/patient-prescription-view';
import { PatientNotifications } from './features/patient/pages/notifications/patient-notifications';
import { PatientPayments } from './features/patient/pages/payments/patient-payments';
import { PatientProfile } from './features/patient/pages/profile/patient-profile';
import { DoctorToday } from './features/doctor/pages/today/doctor-today';
import { DoctorRequests } from './features/doctor/pages/requests/doctor-requests';
import { DoctorRecords } from './features/doctor/pages/records/doctor-records';
import { PrescriptionCreate } from './features/doctor/pages/prescription-create/prescription-create';
import { PrescriptionView } from './features/doctor/pages/prescription-view/prescription-view';
import { DoctorNotifications } from './features/doctor/pages/notifications/doctor-notifications';
import { DoctorAccessRequests } from './features/doctor/pages/access-requests/doctor-access-requests';
import { DoctorEarnings } from './features/doctor/pages/earnings/doctor-earnings';
import { DoctorProfile } from './features/doctor/pages/profile/doctor-profile';

export const routes: Routes = [
  { path: '', component: HomeRedirect },

  {
    path: 'login',
    component: Login
  },
  {
    path: 'register/patient',
    component: RegisterPatient
  },
  {
    path: 'register/doctor',
    component: RegisterDoctor
  },
  {
    path: 'select-city',
    component: SelectCity,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'PATIENT' }
  },

  {
    path: 'patient',
    component: PatientLayout,
    canActivate: [AuthGuard, CityGuard, RoleGuard],
    data: { role: 'PATIENT' },
    children: [
      { path: '', redirectTo: 'search-doctors', pathMatch: 'full' },
      { path: 'search-doctors', component: SearchDoctors },
      { path: 'book/:doctorId', component: BookAppointment },
      { path: 'appointments', component: PatientAppointments },
      { path: 'medical-history', component: PatientMedicalHistory },
      { path: 'prescriptions', component: PatientPrescriptions },
      { path: 'prescriptions/:id', component: PatientPrescriptionView },
      { path: 'notifications', component: PatientNotifications },
      { path: 'payments', component: PatientPayments },
      { path: 'profile', component: PatientProfile }
    ]
  },

  {
    path: 'doctor',
    component: DoctorLayout,
    canActivate: [AuthGuard, CityGuard, RoleGuard],
    data: { role: 'DOCTOR' },
    children: [
      { path: '', redirectTo: 'today', pathMatch: 'full' },
      { path: 'today', component: DoctorToday },
      { path: 'requests', component: DoctorRequests },
      { path: 'appointments', component: AppointmentList },
      { path: 'prescriptions/create/:appointmentId', component: PrescriptionCreate },
      { path: 'prescriptions/:id', component: PrescriptionView },
      { path: 'notifications', component: DoctorNotifications },
      { path: 'records', component: DoctorRecords },
      { path: 'access-requests', component: DoctorAccessRequests },
      { path: 'earnings', component: DoctorEarnings },
      { path: 'profile', component: DoctorProfile }
    ]
  },

  // Backward compatibility / old links
  { path: 'appointments', redirectTo: '', pathMatch: 'full' },

  {
    path: '**',
    redirectTo: ''
  }
];
