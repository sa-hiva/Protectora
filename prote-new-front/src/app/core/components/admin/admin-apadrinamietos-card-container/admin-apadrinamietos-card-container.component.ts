import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ApadrinamientosCardComponent } from '../apadrinamientos-card/apadrinamientos-card.component';
import { CommonModule } from '@angular/common';
import { AnimalService } from '../../../services/animal.service';
import { AnimalAdmin } from '../../../models/animal-admin.model';

@Component({
  selector: 'app-admin-apadrinamietos-card-container',
  standalone: true,
  imports: [ApadrinamientosCardComponent, CommonModule],
  templateUrl: './admin-apadrinamietos-card-container.component.html',
  styleUrls: ['./admin-apadrinamietos-card-container.component.scss']
})
export class AdminApadrinamietosCardContainerComponent implements OnInit, OnChanges {

  @Input() textoBusqueda: string = '';
  animales: AnimalAdmin[] = [];
  animalesFiltrados: AnimalAdmin[] = [];

  currentPage: number = 1; // Página actual.
  cardsPerPage: number = 16; // 

  constructor(private readonly animalService: AnimalService) { }

  ngOnInit(): void {
    this.animalService.obtenerAnimalesAdmin().subscribe({
      next: (animals) => {
        this.animales = animals;
        this.filtrarSolicitudes();
      },
      error: (err) => console.error('Error al cargar animales', err)
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['textoBusqueda']) {
      this.filtrarSolicitudes();
    }
  }

  filtrarSolicitudes(): void {
    const texto = this.textoBusqueda.toLowerCase().trim();

    this.animalesFiltrados = this.animales.filter(animal =>
      animal.nombre.toLowerCase().includes(texto) ||
      animal.apadrinamientos?.some(ap =>
        ap.suscripcionId?.toLowerCase().includes(texto) ||
        ap.padrino?.nombre?.toLowerCase().includes(texto) ||
        ap.padrino?.apellidos?.toLowerCase().includes(texto) ||
        ap.padrino?.email?.toLowerCase().includes(texto) ||
        ap.padrino?.alias?.toLowerCase().includes(texto)
      )
    );

    this.currentPage = 1;
  }

  get paginatedAnimales(): AnimalAdmin[] {
    const startIndex = (this.currentPage - 1) * this.cardsPerPage;
    return this.animalesFiltrados.slice(startIndex, startIndex + this.cardsPerPage);
  }

  getIndexArray(): number[] {
    return Array.from({ length: this.cardsPerPage }, (_, i) => i);
  }

  totalPages(): number {
    return Math.ceil(this.animalesFiltrados.length / this.cardsPerPage);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }
}
