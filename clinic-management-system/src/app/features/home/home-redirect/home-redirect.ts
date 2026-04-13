import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CityService } from '../../../core/services/city.service';

@Component({
  selector: 'app-home-redirect',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home-redirect.html',
  styleUrl: './home-redirect.scss'
})
export class HomeRedirect implements OnInit {
  constructor(
    private readonly auth: AuthService,
    private readonly city: CityService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();

    if (!user || !this.auth.isAuthenticated()) {
      void this.router.navigateByUrl('/login');
      return;
    }

    if (user.role === 'DOCTOR') {
      if (user.city) {
        this.city.setSelectedCity(user.city);
        void this.router.navigateByUrl('/doctor/today');
        return;
      }
      void this.router.navigateByUrl('/doctor/today');
      return;
    }

    const selectedCity = this.city.getSelectedCity();
    if (!selectedCity) {
      void this.router.navigateByUrl('/select-city');
      return;
    }

    void this.router.navigateByUrl('/patient/search-doctors');
  }
}
