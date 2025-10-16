import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-admin.component.html',
  styleUrl: './login-admin.component.scss'
})
export class LoginAdminComponent {

  constructor(private readonly authService: AuthService, private readonly router: Router) { }

  emailNoEncontrado: boolean = false;
  emailNoAutorizado: boolean = false;
  errorLogin: boolean = false;
  email: string = '';
  password: string = '';

  @ViewChild('emailInput') emailInput!: NgModel;
  @ViewChild('passwordInput') passwordInput!: NgModel;

  enviarCredencialesLogin() {

    if (this.emailInput.invalid || this.passwordInput.invalid) {
      this.emailInput.control.markAsTouched();
      this.passwordInput.control.markAsTouched();
      return;
    }

    this.authService.loginAdmin(this.email, this.password).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        this.router.navigate(['/admin/dashboard']);
      },
      error: (error) => {
        console.log('Error al iniciar sesión:', error);
        if (error.status === 401) {
          this.emailNoAutorizado = true;
        } else {
          this.errorLogin = true;
        }
      }
    });
  }
}
