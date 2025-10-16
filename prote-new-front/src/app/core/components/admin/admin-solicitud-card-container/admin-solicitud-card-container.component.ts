import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { AdminSolicitudCardComponent } from '../admin-solicitud-card/admin-solicitud-card.component';
import { CommonModule } from '@angular/common';
import { Solicitud } from '../../../models/solicitud.model';
import { AdopcionService } from '../../../services/adopcion.service';
;

@Component({
  selector: 'app-admin-solicitud-card-container',
  standalone: true,
  imports: [AdminSolicitudCardComponent, CommonModule],
  templateUrl: './admin-solicitud-card-container.component.html',
  styleUrl: './admin-solicitud-card-container.component.scss'
})
export class AdminSolicitudCardContainerComponent implements OnInit, OnChanges {

  @Input() textoBusqueda: string = '';

  //  animales: AnimalCompleto[] = [];
  solicitudes: Solicitud[] = [];
  solicitudesFiltradas: Solicitud[] = [];
  solicitudesAprobadas: Solicitud[] = [];
  solicitudesPendientes: Solicitud[] = [];
  solicitudesDenegadas: Solicitud[] = [];

  //  constructor(private animalService: AnimalService) {}
  constructor(private readonly adopcionService: AdopcionService) { }


  ngOnInit(): void {
    this.adopcionService.getSolicitudes().subscribe({
      next: (data) => {
        this.solicitudes = data;
        this.ordenarSolicitudes(this.solicitudes);
      },
      error: (error) => {
        console.log("Ha habido un error descargando los animales a modificar", error)
      },
      complete: () => {
        console.log("Ya terminaste de descargar todas las solicitudes en solicitud-card-container")
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['textoBusqueda']) {
      this.filtrarSolicitudes();
    }
  }

  filtrarSolicitudes(): void {
    const texto = this.textoBusqueda.toLowerCase().trim();
     if(this.solicitudes.length === 0) {
    return;
    }
    this.solicitudesFiltradas = this.solicitudes.filter(solicitud =>
      solicitud.nombre.toLowerCase().includes(texto) ||
      solicitud.apellidos.toLowerCase().includes(texto) ||
      solicitud.email.toLowerCase().includes(texto) ||
      solicitud.numeroSolicitud?.toString().includes(texto) || 
      solicitud.nombreAnimal.toLowerCase().includes(texto)
    );
  
    this.ordenarSolicitudes(this.solicitudesFiltradas);
  }


  ordenarSolicitudes(solicitudesFiltradas: Solicitud[]) {

    this.solicitudesAprobadas = solicitudesFiltradas?.filter(solicitud => solicitud.estadoSolicitud === 'aprobada');
    this.solicitudesPendientes = solicitudesFiltradas?.filter(solicitud => solicitud.estadoSolicitud === 'pendiente');
    this.solicitudesDenegadas = solicitudesFiltradas?.filter(solicitud => solicitud.estadoSolicitud === 'denegada');

  }
}
