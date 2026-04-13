import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CityService } from '../../../core/services/city.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-patient-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './patient-layout.html',
  styleUrl: './patient-layout.scss'
})
export class PatientLayout {
  private userId: string | null = null;

  constructor(
    private readonly auth: AuthService,
    private readonly city: CityService,
    private readonly notifications: NotificationService,
    private readonly router: Router
  ) {
    this.userId = this.auth.getCurrentUser()?.id ?? null;
  }

  get selectedCity(): string {
    return this.city.getSelectedCity() ?? '';
  }

  get unreadNotifications(): number {
    if (!this.userId) return 0;
    return this.notifications.unreadCount(this.userId);
  }

  logout(): void {
    this.city.clearSelectedCity();
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
