import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FichaSolicitudComponent } from './ficha-solicitud/ficha-solicitud.component';
import { PreguntasSolicitudComponent } from "./preguntas-solicitud/preguntas-solicitud.component";
import { CommonModule } from '@angular/common';
import { AdopcionService } from '../../../core/services/adopcion.service';
import { Solicitud } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-solicitud-detalle',
  standalone: true,
  imports: [PreguntasSolicitudComponent, CommonModule, FichaSolicitudComponent],
  templateUrl: './solicitud-detalle.component.html',
  styleUrl: './solicitud-detalle.component.scss'
})
export class SolicitudDetalleComponent implements OnInit {

  solicitudId!: number;
  solicitud?: Solicitud;
  solicitudesActivas : number = 1;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly adopcionService: AdopcionService
  ) { }

  ngOnInit(): void {
    this.adopcionService.getSolicitudes().subscribe({
      next: (data) => {
        const idSolicitud = Number(this.route.snapshot.paramMap.get('idSolicitud'));

        const solicitudEncontrada = data.find((solicitud) => solicitud.id === idSolicitud) as Solicitud;
        if (solicitudEncontrada) {
          this.solicitud = solicitudEncontrada;
          this.solicitudesActivas = data.filter((solicitud) => solicitud.estadoSolicitud === 'pendiente' && solicitud.email === this.solicitud?.email).length;
        } else {
          console.error("No se encontró la solicitud con ID ", idSolicitud);
          this.router.navigate(['/solicitudes']);
        }

      },
      error: (error) => {
        console.error("Error al obtener solicitudes: ", error);
      }
    });
  }
}
