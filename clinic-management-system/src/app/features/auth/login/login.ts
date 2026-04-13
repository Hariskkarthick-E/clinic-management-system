import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CityService } from '../../../core/services/city.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  username = '';
  password = '';
  error = '';

  submitted = false;
  showPassword = false;

  forgotOpen = false;
  forgotIdentifier = '';
  forgotMessage = '';

  constructor(
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly city: CityService
  ) {}

  async onSubmit(): Promise<void> {
    this.submitted = true;
    this.error = '';

    if (!this.username.trim() || !this.password) {
      return;
    }

    const res = await this.auth.loginAsync(this.username, this.password);
    if (!res.ok) {
      this.error = res.message ?? 'Login failed';
      return;
    }

    const user = this.auth.getCurrentUser();
    if (user?.role === 'DOCTOR') {
      if (user.city) {
        this.city.setSelectedCity(user.city);
      }
      void this.router.navigateByUrl('/doctor/today');
      return;
    }

    void this.router.navigateByUrl('/select-city');
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleForgot(): void {
    this.forgotOpen = !this.forgotOpen;
    this.forgotMessage = '';
    this.forgotIdentifier = this.username;
  }

  sendReset(): void {
    this.forgotMessage = '';
    if (!this.forgotIdentifier.trim()) {
      this.forgotMessage = 'Please enter your email or phone.';
      return;
    }
    this.forgotMessage = 'If an account exists, a reset link will be sent (mock).';
  }

  get demoPatient(): { email: string; phone: string; password: string } {
    return { email: 'patient1.chennai@test.com', phone: '9000000001', password: 'Test@123' };
  }

  get demoDoctor(): { email: string; phone: string; password: string } {
    return { email: 'doctor.doc-chn-1@test.com', phone: '8100000000', password: 'Test@123' };
  }

}
