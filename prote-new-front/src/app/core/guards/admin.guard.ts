import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root'})
export class AdminGuard implements CanActivate {

  constructor(private readonly authService: AuthService, private readonly router: Router) {}

  canActivate(): boolean {
    
    const role = this.authService.getUserRole();
    if (role === 'ADMIN' && !this.authService.isTokenExpired()) {
      return true;
    }
    this.router.navigate(['/login-admin']);
    return false;
  }
}