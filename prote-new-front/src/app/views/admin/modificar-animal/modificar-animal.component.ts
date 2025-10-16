import { Component, HostListener, OnInit } from '@angular/core';
import { AdminFichaAnimalComponent } from "../../../core/components/admin/admin-ficha-animal/admin-ficha-animal.component";
import { CommonModule } from '@angular/common';
import { AnimalCompleto } from '../../../core/models/animal-completo.model';
import { AnimalService } from '../../../core/services/animal.service';
import { New } from '../../../core/models/new.model';

import { ActivatedRoute } from '@angular/router';
import { SelectorAnimalComponent } from "../../../core/components/selector-animal/selector-animal.component";

@Component({
  selector: 'app-modificar-animal',
  standalone: true,
  imports: [CommonModule, AdminFichaAnimalComponent, SelectorAnimalComponent],
  templateUrl: './modificar-animal.component.html',
  styleUrl: './modificar-animal.component.scss'
})
export class ModificarAnimalComponent implements OnInit {

  selectorVisible = true;
  fichaVisible = false;

  animalFormTouched = false;

  mostrarElemento(datoAMostrar: string): void {
    this.selectorVisible = datoAMostrar === 'selector';
    this.fichaVisible = datoAMostrar === 'ficha';
  }

  animalElegido?: AnimalCompleto;
  listaAnimales: AnimalCompleto[] = [];

  constructor(private readonly animalService: AnimalService, private readonly route: ActivatedRoute) { };

  ngOnInit(): void {
    this.animalService.getAllAnimals().subscribe({
      next: (data) => {
        this.listaAnimales = data;
      },
      error: (error) => {
        console.log("Ha habido un error descargando los animales a modificar", error)
      },
      complete: () => {
        console.log("Ya terminaste de descargar todos los animales en admin/modificar-animal")
      }
    })
  }

  elegirAnimal(id: number) {
    this.animalElegido = this.listaAnimales.find((animal) => {
      return animal.id === id; 
    }) as AnimalCompleto;
    this.mostrarElemento('ficha');
  }

  newOriginal ?: New;
  idAnimalOriginal : number = 0;

  get noPuedeSalir(): boolean {
    return  this.animalFormTouched;
  }

  markAnimalFormAsTouched(value: boolean){
    this.animalFormTouched = value;
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: Event) {
    if (this.animalFormTouched ) {
      if (!confirm('¿Seguro que quieres salir sin guardar los cambios?')) {
        event.preventDefault();
      }
    }
   }
}

