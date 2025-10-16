import { Component, Input, OnInit } from '@angular/core';
import { Solicitud } from '../../../../core/models/solicitud.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../../environments/environment';
import { AdopcionService } from '../../../../core/services/adopcion.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-ficha-solicitud',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './ficha-solicitud.component.html',
  styleUrls: ['./ficha-solicitud.component.scss']
})
export class FichaSolicitudComponent implements OnInit {

  @Input() solicitud!: Solicitud;

  urlServidorImgs = environment.apiUrl;
  constructor(private readonly adopcionService: AdopcionService, private readonly router: Router) { };


  nuevaObservacion: string = '';
  observaciones: string[] = [];
  mostrarTextarea: boolean = false;  // Controla la visibilidad del textarea
  mostrarObservaciones: boolean = false; // Controla la visibilidad de las observaciones
  mostrarInteriorObservaciones: boolean = false;
  modalDenegar: boolean = false;
  modalAprobar: boolean = false;
  mostrarPopover: boolean = false;
  posicionX = 0;
  posicionY = 0;

  get aprobarBtnOff(): boolean {
    return !(this.entrevista && this.visita && this.contrato);
  }

  actualizarPosicion(event: MouseEvent) {
    this.posicionX = event.clientX + 10; // Añade un pequeño margen
    this.posicionY = event.clientY + 10;
  }


  //Variables del form
  entrevista: boolean = false;
  visita: boolean = false;
  contrato: boolean = false;
  comentariosAdmin: string = '';


  ngOnInit(): void {
    if (this.solicitud) {
      this.entrevista = this.solicitud.entrevista || false;
      this.visita = this.solicitud.visita || false;
      this.contrato = this.solicitud.contrato || false;
      this.observaciones = this.solicitud.comentariosAdmin?.split('|') || []; // Inicializa las observaciones desde el comentario del admin
      this.observaciones = this.observaciones.filter(ob => ob.trim() !== ''); // Filtra las observaciones vacías
    }

  }

  getEstadoClass(): string {
    switch (this.solicitud.estadoSolicitud) {
      case 'pendiente':
        return '🟠 Pendiente';
      case 'aprobada':
        return '🟢 Aprobada';
      case 'denegada':
        return '🔴 Denegada';
      default:
        return '';
    }
  }

  getEstadoColor(): string {
    switch (this.solicitud.estadoSolicitud) {
      case 'pendiente':
        return 'orange';
      case 'aprobada':
        return 'green';
      case 'denegada':
        return 'red';
      default:
        return '';
    }
  }

  guardarObservacion() {
    if (this.nuevaObservacion.trim()) {
      this.observaciones.push(this.nuevaObservacion);
      this.nuevaObservacion = '';
    }
    this.actualizarComentariosAdmin();
  }

  eliminarObservacion(index: number) {
    this.observaciones.splice(index, 1);
    this.actualizarComentariosAdmin();
  }

  actualizarComentariosAdmin() {
    this.comentariosAdmin = this.observaciones.join('|'); // Unir las observaciones con el separador '|'
    this.solicitud.comentariosAdmin = this.comentariosAdmin; // Actualizar el comentario del admin en la solicitud
  }

  toggleTextarea() {
    if (this.mostrarTextarea) {
      this.guardarObservacion();  // Guardar observación cuando se oculta el textarea
    }
    this.mostrarTextarea = !this.mostrarTextarea;  // Alternar la visibilidad del textarea
  }

  toggleObservaciones() {
    this.mostrarObservaciones = !this.mostrarObservaciones;
    setTimeout(() => {
      this.mostrarInteriorObservaciones = !this.mostrarInteriorObservaciones;
    }, 50); // 200 ms = 0.2 segundos

    console.log("Entrevista = ", this.entrevista);
  }


  cerrarModal(){
    this.modalDenegar = false;
    this.modalAprobar = false;
  }



  aprobarSolicitud(origen: string) {
    if (origen != 'modal') {
      this.modalAprobar = true;
    } else {
      this.solicitud.estadoSolicitud = 'aprobada';
      this.actualizarSolicitud('aprobar');
    }
  }

  denegarSolicitud(origen: string) {
    if (origen != 'modal') {
      this.modalDenegar = true;
    } else {
      this.solicitud.estadoSolicitud = 'denegada';
      this.actualizarSolicitud('denegar');
    }
  }

  actualizarSolicitud(accion: string) {
    this.solicitud.entrevista = this.entrevista;
    this.solicitud.visita = this.visita;
    this.solicitud.contrato = this.contrato;

    this.adopcionService.actualizarSolicitud(this.solicitud, accion).subscribe({
      next: (data) => {
        console.log('Solicitud actualizada:', data);
        this.modalDenegar = false;
        this.modalAprobar = false;
      },
      error: (error) => {
        console.error('Error al actualizar la solicitud:', error);
      },
      complete: () => {
        console.log('Proceso de actualización de solicitud completado.');
        this.router.navigate(['/admin/solicitudes']);
      }
    });

  }



}
