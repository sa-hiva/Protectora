import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { AnimalCompleto } from '../../models/animal-completo.model';
import { CommonModule } from '@angular/common';
import { AdminAnimalCardComponent } from "../admin/admin-animal-card/admin-animal-card.component";

@Component({
  selector: 'app-selector-animal',
  standalone: true,
  imports: [ CommonModule, AdminAnimalCardComponent],
  templateUrl: './selector-animal.component.html',
  styleUrls: ['./selector-animal.component.scss']
})
export class SelectorAnimalComponent {
  @Input() listaAnimales: AnimalCompleto[] = [];
  @Output() animalIdSeleccionado = new EventEmitter<number>();

  currentPage: number = 1;
  cardsPerPage: number = 16;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['listaAnimales']) {
      console.log('Lista de animales cambiada', changes['listaAnimales']);
      this.currentPage = 1;
    }
  }

  seleccionarAnimal(idElegido: number) {
    console.log("idElegido: ", idElegido);
    this.animalIdSeleccionado.emit(idElegido);
  }

  get totalPages(): number {
    return Math.ceil(this.listaAnimales.length / this.cardsPerPage);
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  getPagesArray(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

  // NUEVO: índices de 0 a cardsPerPage - 1
  getIndexArray(): number[] {
    return Array(this.cardsPerPage).fill(0).map((_, i) => i);
  }

  // NUEVO: animales visibles en la página actual
  get paginatedAnimales(): AnimalCompleto[] {
    const start = (this.currentPage - 1) * this.cardsPerPage;
    return this.listaAnimales.slice(start, start + this.cardsPerPage);
  }
}
