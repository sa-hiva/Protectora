import { Component, Input, OnInit } from '@angular/core';
import { Padrino } from '../../../models/padrino.model';
import { CommonModule } from '@angular/common';
import { ApadrinamientoPublico } from '../../../models/apadrinamiento-publico.model';
import { PadrinoPublico } from '../../../models/padrino-publico.model';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-resumen-datos-padrino',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resumen-datos-padrino.component.html',
  styleUrl: './resumen-datos-padrino.component.scss'
})
export class ResumenDatosPadrinoComponent implements OnInit {
  @Input() padrino?: Padrino;
  @Input() padrinoPublico?: PadrinoPublico;
  @Input() apadrinamientosPublicos: ApadrinamientoPublico[] = [];
  fechaMasAntigua: string = '';

  urlServidorImgs = environment.apiUrl;
  ngOnInit() {

    if (this.padrino) {
      this.padrinoPublico = {
        id: this.padrino.id,
        alias: this.padrino.alias,
        avatar: this.padrino.avatar,
        titulo: this.padrino.titulo,
        logros: this.padrino.logros
      };
    }

    if (this.apadrinamientosPublicos.length == 0 && this.padrino) {
      this.apadrinamientosPublicos = this.padrino.apadrinamientos
        .map(a => ({
          id: a.id,
          fechaInicio: a.fechaInicio,
          fechaFin: a.fechaFin,
          estatus: a.estatus,
          fotoAnimal: a.fotoAnimal,
          animalId: a.animalId,
          nombreAnimal: a.nombreAnimal,
          tiempoPadrino: a.tiempoPadrino,
          padrinoPublico: {
            id: a.padrino?.id || 0,
            alias: a.padrino?.alias || 'Padrino Eliminado',
            avatar: a.padrino?.avatar || 'imgs/avatares/01.png',
            titulo: a.padrino?.titulo || '',
            logros: a.padrino?.logros || []
          }
        }));
    }

   // TODO: MIRAR CON SARA POR SI ACADOS
    if (this.apadrinamientosPublicos && this.apadrinamientosPublicos.length > 0) {
      const primerItem = this.apadrinamientosPublicos[0];
      this.fechaMasAntigua = this.apadrinamientosPublicos.reduce(
        (min, actual) => actual.fechaInicio < min.fechaInicio ? actual : min,
        primerItem // Valor inicial de acumulación
      ).fechaInicio;
      console.log("La fecha más antigua es: ", this.fechaMasAntigua);
    } else {
      console.log("No hay apadrinamientos públicos para analizar.");
      // O maneja el caso cuando el arreglo está vacío, según la lógica de tu aplicación.
    }

  }

}
