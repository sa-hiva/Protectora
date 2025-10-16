import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';

import { AnimalService } from '../../../core/services/animal.service';
import { ApadrinamientoService } from '../../../core/services/apadrinamiento.service';
import { environment } from '../../../../environments/environment';

import { Apadrinamiento } from '../../../core/models/apadrinamiento.model';
import { AnimalAdmin } from '../../../core/models/animal-admin.model';
import { AdminFichaApadrinamientoComponent } from '../../../core/components/admin/admin-ficha-apadrinamiento/admin-ficha-apadrinamiento.component';

@Component({
  selector: 'app-apadrinamientos-detalle',
  standalone: true,
  imports: [CommonModule, AdminFichaApadrinamientoComponent],
  templateUrl: './apadrinamientos-detalle.component.html',
  styleUrls: ['./apadrinamientos-detalle.component.scss']
})
export class ApadrinamientosDetalleComponent implements OnInit {
  animal!: AnimalAdmin;
  apadrinamientos: Apadrinamiento[] = [];
  apadrinamientosActivos: Apadrinamiento[] = [];
  apadrinamientosFinalizados: Apadrinamiento[] = [];
  padrinosGlobales: number = 0;
  dineroGlobal: number = 0;
  porcentajePadrinos: number = 0;
  porcentajeDinero: number = 0;
  copySuccess: boolean = false;
  porcentajesCalculados: boolean = false;
  urlServidorImgs = environment.apiUrl;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly animalService: AnimalService,
    private readonly apadrinamientoService: ApadrinamientoService
  ) {}

  ngOnInit(): void {
    const idString = this.route.snapshot.paramMap.get('idApadrinamientos');
    if (idString) {
      const animalId = Number(idString);
      forkJoin([
        this.animalService.obtenerAnimalesAdmin(),
        this.apadrinamientoService.obtenerStatsApadrinamiento()
      ]).subscribe({
        next: ([animals, stats]) => {
          this.animal = animals.find(a => a.id === animalId)!;
          if (!this.animal) {
            console.error('Animal no encontrado');
            return;
          }
          this.apadrinamientos = this.animal.apadrinamientos || [];
          this.filtrarApadrinamientos();

          this.dineroGlobal = stats.totalDinero;
          this.padrinosGlobales = stats.totalPadrinos;
          console.log(`Total de padrinos: ${this.padrinosGlobales}`);
          console.log(`Total de dinero: ${this.dineroGlobal}`);

          this.calcularPorcentajes();
        },
        error: (error) => {
          console.error('Error en las peticiones:', error);
        }
      });
    } else {
      console.error('No se encontró el parámetro idApadrinamientos en la URL');
    }
  }

  copyEmails(): void {
    const emails = this.apadrinamientosActivosActuales
      .map(apadrinamiento => apadrinamiento.padrino?.email)
      .join(', ');

    navigator.clipboard.writeText(emails)
      .then(() => {
        this.copySuccess = true;
        setTimeout(() => this.copySuccess = false, 3000);
      })
      .catch(err => {
        console.error('Error al copiar correos:', err);
      });
  }

  padrinosTotales(): number {
    // Filtra exactamente por "activo". Asegúrate de que tus datos usen este estatus.
    return this.apadrinamientos.filter(app => app.estatus.toLowerCase() === 'activo').length;
  }

  dineroTotal(): number {
    return this.apadrinamientos
      .filter(app => app.estatus.toLowerCase() === 'activo')
      .reduce((total, current) => total + current.importe, 0);
  }

  calcularPorcentajes(): void {
    const padrinosDelAnimal = this.padrinosTotales();
    const dineroDelAnimal = this.dineroTotal();

    this.porcentajePadrinos = this.padrinosGlobales === 0 ? 0 : (padrinosDelAnimal * 100 / this.padrinosGlobales);
    this.porcentajeDinero = this.dineroGlobal === 0 ? 0 : (dineroDelAnimal * 100 / this.dineroGlobal);

    this.porcentajesCalculados = true;
  }

  get apadrinamientosActivosActuales(): Apadrinamiento[] {
    return this.apadrinamientosActivos;
  }

  get apadrinamientosFinalizadosActuales(): Apadrinamiento[] {
    return this.apadrinamientosFinalizados;
  }

  filtrarApadrinamientos(): void {
    const todos = this.animal.apadrinamientos || [];
    this.apadrinamientosActivos = todos.filter(a => a.estatus.toLowerCase() !== 'finalizado');
    this.apadrinamientosFinalizados = todos.filter(a => a.estatus.toLowerCase() === 'finalizado');
  }

  onApadrinamientoCancelado(apadrinamiento: Apadrinamiento): void {
    const cancelado = this.animal.apadrinamientos?.find(a => a.suscripcionId === apadrinamiento.suscripcionId);
    if (cancelado) {
      cancelado.estatus = 'finalizado';
      this.filtrarApadrinamientos();
      console.log('Apadrinamiento cancelado correctamente');
    }
    this.calcularPorcentajes();
  }
}
