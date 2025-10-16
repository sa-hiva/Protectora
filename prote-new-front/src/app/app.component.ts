import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './core/components/header/header.component';
import { FooterComponent } from './core/components/footer/footer.component';
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AdminSidenavComponent } from "./core/components/admin/admin-sidenav/admin-sidenav.component";
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, AdminSidenavComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'protectora-front';

  isAdmin = false; 

  constructor(private readonly router: Router, private readonly authService : AuthService) {}

  ngOnInit(): void {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)) 
      .subscribe(() => {
        this.isAdmin = this.router.url.startsWith('/admin');
      });

      // Existe NavigationEnd, NavigationStart, NAvigationError y NavigationCancel
      // NavigationEnd es que se llegó a la URL de destino exitosamente
      // Nos suscribimos para volver a ejecutar el método si la URL cambia exitosamente
      // Si la ruta empieza por admin, entonces a la variable isAdmin le damos un true

     if (this.authService.isTokenExpired()){
      localStorage.removeItem('token');
     }


      const sessionTimestamp = localStorage.getItem('sessionTimestamp');
      if (sessionTimestamp && (Date.now() - parseInt(sessionTimestamp)) > 300000) {
      this.limpiarDatosPagoDeLocalStorage();
      this.limpiarDatosFormDeLocalStorage();
      }
  }

    limpiarDatosPagoDeLocalStorage() {
    localStorage.removeItem('stripeClientSecret');
    localStorage.removeItem('suscripcionId');
    localStorage.removeItem('sessionTimestamp');

  }

  limpiarDatosFormDeLocalStorage() {
    localStorage.removeItem('modificando');
    localStorage.removeItem('nombre');
    localStorage.removeItem('apellidos');
    localStorage.removeItem('email');
    localStorage.removeItem('alias');
    localStorage.removeItem('avatar');
    localStorage.removeItem('importe');
    localStorage.removeItem('emailEnviadoBool');
    localStorage.removeItem('emailEnviadoSt')
    localStorage.removeItem('currentStep');
  }
}
