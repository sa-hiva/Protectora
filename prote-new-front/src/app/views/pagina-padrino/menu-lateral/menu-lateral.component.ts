import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu-lateral',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-lateral.component.html',
  styleUrl: './menu-lateral.component.scss'
})
export class MenuLateralComponent {
@Output() cambiarTab: EventEmitter<string> = new EventEmitter<string>();
@Output() closeMenu  = new EventEmitter<void>();
vistaActual: string = 'perfil-pagina';
modalCerrarSesion: boolean = false;

constructor(private readonly router: Router) { };  

  cambiarVista(vista: string) {
    this.vistaActual = vista;
    this.cambiarTab.emit(vista);
  }

  confirmarCerrarSesion(){
    this.modalCerrarSesion = true;
  }

  cerrarSesion() {
    localStorage.removeItem('token');
    this.modalCerrarSesion = false;
    this.router.navigate(['/home']);
  }

  cerrarModal(){
    this.modalCerrarSesion = false;
  }

  onTab(tab: string) {
    this.cambiarTab.emit(tab);
  }
  onClose() {
    this.modalCerrarSesion = false;
    this.closeMenu.emit();
  }
  
}
