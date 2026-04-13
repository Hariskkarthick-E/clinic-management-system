import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register-patient',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register-patient.html',
  styleUrl: './register-patient.scss'
})
export class RegisterPatient {
  name = '';
  email = '';
  phone = '';
  password = '';

  showPassword = false;

  error = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  async submit(): Promise<void> {
    this.error = '';

    const res = await this.auth.registerPatientAsync({
      name: this.name,
      email: this.email,
      phone: this.phone,
      password: this.password
    });

    if (!res.ok) {
      this.error = res.message ?? 'Registration failed';
      return;
    }

    void this.router.navigateByUrl('/select-city');
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }
}
