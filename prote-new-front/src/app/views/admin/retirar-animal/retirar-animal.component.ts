import { Component, OnInit } from '@angular/core';
import { SelectorAnimalComponent } from "../../../core/components/selector-animal/selector-animal.component";
import { AnimalService } from '../../../core/services/animal.service';
import { AnimalCompleto } from '../../../core/models/animal-completo.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-retirar-animal',
  standalone: true,
  imports: [SelectorAnimalComponent, CommonModule],
  templateUrl: './retirar-animal.component.html',
  styleUrls: ['./retirar-animal.component.scss']
})
export class RetirarAnimalComponent implements OnInit {

  constructor(private readonly animalService: AnimalService) { }

  idAnimal!: number;
  showConfirmModal: boolean = false;
  confirmDelete: boolean = false;
  listaAnimales: AnimalCompleto[] = [];

  ngOnInit(): void {
    this.obtenerListaAnimales();
  }

  obtenerListaAnimales(): void {
    this.animalService.getAllAnimals().subscribe({
      next: (data) => {
        this.listaAnimales = data;
      },
      error: (error) => {
        console.log("Ha habido un error descargando los animales", error);
      },
      complete: () => {
        console.log("Se han descargado todos los animales.");
      }
    });
  }

  elegirAnimalPorId(idElegido: number) {
    this.idAnimal = idElegido;
    this.showConfirmModal = true;
  }

  cancelarEliminarAnimal() {
    this.showConfirmModal = false;
  }

  eliminarAnimal() {
    this.confirmDelete = true;
    console.log("Se va a eliminar al animal con id: ", this.idAnimal);
    if (this.idAnimal && this.confirmDelete) {
      this.animalService.eliminarAnimalPorId(this.idAnimal).subscribe({
        next: () => {
          console.log("Se eliminó el animal.");
          this.obtenerListaAnimales();
          this.showConfirmModal = false;
        },
        error: (err) => {
          console.error('Error al eliminar el animal:', err);
        }
      });
    }
  }
}
