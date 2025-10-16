import { Component, Input } from '@angular/core';
import { Padrino } from '../../../models/padrino.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-padrino-card',
  standalone: true,
  imports: [],
  templateUrl: './admin-padrino-card.component.html',
  styleUrl: './admin-padrino-card.component.scss'
})
export class AdminPadrinoCardComponent {
  @Input() padrino!: Padrino;
  
  constructor(private readonly router: Router) { }
  
      goToPadrinoDetalle(padrino: Padrino) {
        this.router.navigate([`/admin/admin-padrino-detalle`, padrino.id]);
        console.log("Intentas navegar las solicitudes: " + padrino.nombre);
      }
}
