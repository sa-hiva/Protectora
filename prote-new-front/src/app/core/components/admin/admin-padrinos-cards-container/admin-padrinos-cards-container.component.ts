import { Component, Input, SimpleChanges } from '@angular/core';
import { Padrino } from '../../../models/padrino.model';
import { AdminPadrinoCardComponent } from '../admin-padrino-card/admin-padrino-card.component';
import { CommonModule } from '@angular/common';
import { ApadrinamientoService } from '../../../services/apadrinamiento.service';

@Component({
  selector: 'app-admin-padrinos-cards-container',
  standalone: true,
  imports: [AdminPadrinoCardComponent, CommonModule],
  templateUrl: './admin-padrinos-cards-container.component.html',
  styleUrl: './admin-padrinos-cards-container.component.scss'
})
export class AdminPadrinosCardsContainerComponent {
  
  @Input() textoBusqueda: string = '';
  padrino: Padrino[] = [];
  padrinosFiltrados: Padrino[] = [];
  
  currentPage: number = 1; // Página actual.
  cardsPerPage: number = 16; // Número de cards por página.
  
  constructor(private readonly apadrinamientoServie: ApadrinamientoService) { }
  
  ngOnInit(): void {
    this.apadrinamientoServie.obtenerPadrinos().subscribe({
      next: (padrinos) => {
        this.padrino = padrinos;
        this.filtrarSolicitudes();
      },
      error: (err) => console.error('Error al cargar padrinos', err)
    });
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['textoBusqueda']) {
      this.filtrarSolicitudes();
    }
  }
  
  filtrarSolicitudes(): void {
    const texto = this.textoBusqueda.toLowerCase().trim();
  
    if (!texto) {
      this.padrinosFiltrados = [...this.padrino];
      return;
    }
  
    this.padrinosFiltrados = this.padrino.filter(padrino =>
      padrino.nombre.toLowerCase().includes(texto) ||
      padrino.alias.toLowerCase().includes(texto) ||
      padrino.email.toLowerCase().includes(texto) ||
      padrino.apellidos.toLowerCase().includes(texto)
    );
  
    this.currentPage = 1;
  }
  
  get paginatedAnimales(): Padrino[] {
    const startIndex = (this.currentPage - 1) * this.cardsPerPage;
    return this.padrinosFiltrados.slice(startIndex, startIndex + this.cardsPerPage);
  }
  
  // Método para obtener un array de índices basado en cardsPerPage
  getIndexArray(): number[] {
    return Array.from({ length: this.cardsPerPage }, (_, i) => i);
  }
  
  totalPages(): number {
    return Math.ceil(this.padrinosFiltrados.length / this.cardsPerPage);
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

