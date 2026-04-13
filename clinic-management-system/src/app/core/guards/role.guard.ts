import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { AuthService, UserRole } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const required = route.data['role'] as UserRole | undefined;
    if (!required) return true;

    const user = this.auth.getCurrentUser();
    if (!user) return this.router.parseUrl('/login');

    if (user.role !== required) {
      return this.router.parseUrl('/');
    }

    return true;
  }
}
