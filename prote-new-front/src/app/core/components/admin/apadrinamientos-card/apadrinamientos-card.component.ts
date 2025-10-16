import { Component, Input, OnInit } from '@angular/core';
import { Apadrinamiento } from '../../../models/apadrinamiento.model';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../../environments/environment';
import { Router } from '@angular/router';
import { AnimalAdmin } from '../../../models/animal-admin.model';

@Component({
  selector: 'app-apadrinamientos-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './apadrinamientos-card.component.html',
  styleUrl: './apadrinamientos-card.component.scss'
})
export class ApadrinamientosCardComponent implements OnInit {
  @Input() animal!: AnimalAdmin;
  apadrinamietos: Apadrinamiento[] = [];

  ngOnInit(): void {
    this.apadrinamietos = this.animal.apadrinamientos;
  }

  urlServidorImgs = environment.apiUrl;

  padrinosTotales(): number {
    return this.apadrinamietos.filter(app => app.estatus.toLowerCase() !== 'finalizado').length;
  }

  dineroTotal(): number {
    return this.apadrinamietos
      .filter(app => app.estatus.toLowerCase() !== 'finalizado')
      .reduce((total, current) => total + current.importe, 0);
  }

   constructor(private readonly router: Router) { }
      goToApadrinamientos(animal: AnimalAdmin) {
      this.router.navigate([`/admin/apadrinamiento-detalle/`, animal.id]);
        console.log("Intentas navegar las solicitudes de pesto: " + animal.nombre);
      }
}
