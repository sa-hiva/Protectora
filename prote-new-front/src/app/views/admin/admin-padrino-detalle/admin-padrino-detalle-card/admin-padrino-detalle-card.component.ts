import { Component, Input } from '@angular/core';
import { Padrino } from '../../../../core/models/padrino.model';
import { CommonModule } from '@angular/common';
import { ApadrinamientoService } from '../../../../core/services/apadrinamiento.service';
import { EventoPago } from '../../../../core/models/evento-pago.model';

@Component({
  selector: 'app-admin-padrino-detalle-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-padrino-detalle-card.component.html',
  styleUrl: './admin-padrino-detalle-card.component.scss'
})
export class AdminPadrinoDetalleCardComponent {

  @Input() padrino!: Padrino;
  abrirHistorialPagos: boolean = false
  historialPagos: EventoPago[] = [];

  abrirModalEliminar: boolean = false;

  mensajeCopiado: boolean = false;

  constructor(private readonly apadrinamientoService: ApadrinamientoService) { }
  mostrarHistorialPagos() {
    this.apadrinamientoService.obtenerHistorialPagosDePadrino(this.padrino.email).subscribe({
      next: (data) => {
        this.historialPagos = data;
        this.abrirHistorialPagos = true;
      },
      error: (error) => {
        console.log("Ha habido un error enviando el email de cancelacion", error);
      },
      complete: () => {
        console.log("Se ha completado el envio del email de cancelacion.");
      }
    })
  }

  copiarTexto(texto: string | undefined): void {
    if (!texto) {
      console.error('El valor de suscripcionId es undefined');
      return;
    }
    navigator.clipboard.writeText(texto)
      .then(() => {
        this.mensajeCopiado = true;
        setTimeout(() => {
          this.mensajeCopiado = false;
        }, 2000);
      })
      .catch(err => {
        console.error('Error al copiar el contenido:', err);
      });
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

  abrirModalEliminarPadrino() {
    this.abrirModalEliminar = true;
  }

  cancelarEliminacion() {
    this.abrirModalEliminar = false;
  }

  confirmarEliminacion() {
    this.apadrinamientoService.eliminarPadrino(this.padrino.id).subscribe({
      next: () => {
        window.location.reload(); // Fuerza una recarga
      },
      error: (error) => {
        console.error("Error al eliminar el padrino:", error);
      }
    });
  }
}
