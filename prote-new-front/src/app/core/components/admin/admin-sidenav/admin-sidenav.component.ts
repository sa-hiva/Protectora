import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-sidenav',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './admin-sidenav.component.html',
  styleUrl: './admin-sidenav.component.scss'
})
export class AdminSidenavComponent {
  modalCerrarSesion: boolean = false;
  
  constructor(private readonly router: Router) { };  
confirmarCerrarSesion(){
    this.modalCerrarSesion = true;
  }

  cerrarSesion() {
    localStorage.removeItem('token');
    this.modalCerrarSesion = false;
    this.router.navigate(['/login-admin']);
  }

  cerrarModal(){
    this.modalCerrarSesion = false;
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.cerrarModal();
    }
  }
  
}

