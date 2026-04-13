import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CityService } from '../services/city.service';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class CityGuard implements CanActivate {
  constructor(
    private readonly cityService: CityService,
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  canActivate(): boolean | UrlTree {
    const selected = this.cityService.getSelectedCity();
    if (selected) return true;

    const user = this.auth.getCurrentUser();
    if (user?.role === 'DOCTOR') {
      if (user.city) {
        this.cityService.setSelectedCity(user.city);
        return true;
      }
      return true;
    }

    return this.router.parseUrl('/select-city');
  }
}
