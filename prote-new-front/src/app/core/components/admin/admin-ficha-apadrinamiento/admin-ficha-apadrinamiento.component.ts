import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Apadrinamiento } from '../../../models/apadrinamiento.model';
import { ApadrinamientoService } from '../../../services/apadrinamiento.service';
import { CommonModule } from '@angular/common';
import { EventoPago } from '../../../models/evento-pago.model';

@Component({
  selector: 'app-admin-ficha-apadrinamiento',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-ficha-apadrinamiento.component.html',
  styleUrl: './admin-ficha-apadrinamiento.component.scss'
})
export class AdminFichaApadrinamientoComponent {
  @Input() apadrinamiento!: Apadrinamiento;
  @Output() apadrinamientoCancelado = new EventEmitter<Apadrinamiento>();
  abrirModal: boolean = false;
  abrirHistorialPagos: boolean = false
  historialPagos: EventoPago[] = [];

  constructor(private readonly apadrinamientoService: ApadrinamientoService) { }

  abrirModalCancelacion() {
    this.abrirModal = true;
  }

  cerrarModal() {
    this.abrirModal = false;
  }

  cancelarApadrinamiento(padrinoId: number, suscripcionId: string): void {
    this.apadrinamientoService.cancelarApadrinamiento(padrinoId, suscripcionId).subscribe({
      next: () => {


        console.log('Apadrinamiento cancelado correctamente');
        this.apadrinamientoCancelado.emit(this.apadrinamiento);
        this.enviarEmailCancelacion(suscripcionId);
      },
      error: (err) => {
        console.error('Error al cancelar apadrinamiento', err);
      }
    });
  }

  enviarEmailCancelacion(suscripcionId: string) {
    this.apadrinamientoService.enviarEmailApadrinamiento(suscripcionId, 'cancelarAdmin').subscribe({
      next: (data) => {
        console.log("Se ha enviado el email de cancelacion con estos datos: ", data);
      },
      error: (error) => {
        console.log("Ha habido un error enviando el email de cancelacion", error);
      },
      complete: () => {
        console.log("Se ha completado el envio del email de cancelacion.");
      }
    });

  }

  mostrarHistorialPagos() {
    this.apadrinamientoService.obtenerHistorialPagosApadrinamiento(this.apadrinamiento.suscripcionId).subscribe({
      next: (data) => {
        this.historialPagos = data;
        this.abrirHistorialPagos = true;
        console.log(this.historialPagos)
      },
      error: (error) => {
        console.log("Ha habido un error enviando el email de cancelacion", error);
      },
      complete: () => {
        console.log("Se ha completado el envio del email de cancelacion.");
      }
    })
  }

  cerrarHistorialPagos() {
    this.abrirHistorialPagos = false;
  }

  causasMap: { [key: string]: string } = {
    card_declined: 'Tarjeta rechazada por el banco',
    generic_decline: 'Transacción rechazada sin razón específica',
    insufficient_funds: 'Fondos insuficientes en la tarjeta',
    expired_card: 'La tarjeta ha expirado',
    fraudulent: 'El intento fue marcado como fraudulento o no se autenticó correctamente',
    incorrect_cvc: 'El CVC proporcionado fue incorrecto',
  };
}
