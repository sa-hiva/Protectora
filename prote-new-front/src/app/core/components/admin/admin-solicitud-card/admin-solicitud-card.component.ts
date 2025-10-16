import { Component, Input} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Solicitud } from '../../../models/solicitud.model';
import { Router } from '@angular/router';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-admin-solicitud-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-solicitud-card.component.html',
  styleUrl: './admin-solicitud-card.component.scss'
})
export class AdminSolicitudCardComponent {

  @Input() solicitud!: Solicitud;

  urlServidorImgs = environment.apiUrl;

  constructor(private readonly router: Router) { }


    goToSolicitud(solicitud: Solicitud) {
      this.router.navigate([`/admin/solicitud-detalle/`, solicitud.id]);
      console.log("Intentas navegar a esta solicitud: " + this.solicitud.id);
    }

}
