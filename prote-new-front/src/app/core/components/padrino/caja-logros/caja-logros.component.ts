import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Logro } from '../../../models/logro.model';
import { CommonModule } from '@angular/common';
import { ApadrinamientoService } from '../../../services/apadrinamiento.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-caja-logros',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './caja-logros.component.html',
  styleUrls: ['./caja-logros.component.scss']
})
export class CajaLogrosComponent {
  @Input() logros: Logro[] = [];
  @Input() tipo: string = '';
  @Input() titulo: string = '';
  @Output() actualizarLogros = new EventEmitter<Logro[]>();

  logroSeleccionado: any = null;
  modalVisible = false;
  urlServidorImgs = environment.apiUrl;

  constructor(private readonly apadrinamientoService: ApadrinamientoService) { }

  get arraySlotsVacios(): any[] {
    const slotsVacios: number = 6 - this.logros.length % 6;
    switch (this.tipo) {
      case 'aportacion':
        case 'especial':
        if (this.logros.length >= 12) {
          return [];
        }
        break;
      case 'tiempo':
        if (this.logros.length >= 6) {
          return [];
        }
        break;
    }
    return Array(slotsVacios).fill(null);
  }

  abrirModalLogro(logro: any) {
    this.logroSeleccionado = logro;
    this.modalVisible = true;
  }
  
  cerrarModalLogro() {
    this.modalVisible = false;
    this.logroSeleccionado = null;
  }

  async abrirRegalo(logro: Logro, tapa: HTMLImageElement, regalo: HTMLImageElement, bolita: HTMLDivElement) {
    tapa.classList.add('tapa-animada');
    regalo.classList.add('regalo-animado');
    bolita.classList.add('bolita-animada');

    setTimeout(() => {

      logro.visto = true;
      logro.animar = true;

      setTimeout(() => {
        logro.animar = false;
      }, 500);

      const token = localStorage.getItem('token');
      if (token) {
        this.apadrinamientoService.marcarlogroComoVisto(logro.id).subscribe({
          next: (data) => {
            this.actualizarLogros.emit(data);
          },
          error: (error) => {
            console.error("Ha habido un error marcando el logro como visto", error);
          },
          complete: () => {
            console.log("Ya terminaste de marcar el logro como visto");
          }
        });
      }
    }, 1500);
  }
  
handleKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    this.cerrarModalLogro();
  }
}

}
