import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { FiltroAnimal } from '../../../core/models/filtro-animal.model';
import { SearchbarComponent } from "../../../core/components/searchbar/searchbar.component";

@Component({
  selector: 'app-side-nav',
  standalone: true,
  imports: [CommonModule, SearchbarComponent],
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.scss'
})

export class SideNavComponent implements OnInit {

  @Input() filtrosActivos !: FiltroAnimal;
  @Output() filtrosModificados = new EventEmitter<FiltroAnimal>();
  @Output() busquedaActivada = new EventEmitter<string>();

  isMobile: boolean = window.innerWidth < 680;
  showFilters: boolean = !this.isMobile;

  ngOnInit(): void {
    this.checkScreenWidth();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenWidth();
  }

  private checkScreenWidth(): void {
    this.isMobile = window.innerWidth < 680;
    if (!this.isMobile) {
      this.showFilters = true;
    }
  }

  toggleFilters(): void {
    if (this.isMobile) {
      this.showFilters = !this.showFilters;
    }
  }

  onFilterChange(field: keyof FiltroAnimal, value: string, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;

    if (isChecked) {
      if (!this.filtrosActivos[field]?.includes(value)) {
        this.filtrosActivos[field]?.push(value);
      }
    } else {
      if (this.filtrosActivos[field]) {
        const index = this.filtrosActivos[field].indexOf(value);
        if (index > -1) {
          this.filtrosActivos[field].splice(index, 1);
        }
      }
    }

    console.log(this.filtrosActivos);
    this.applyFilters();
  }

  applyFilters(): void {
    console.log(this.filtrosActivos);
    this.filtrosModificados.emit(this.filtrosActivos);
  }

  lanzarBusqueda(textoBusqueda: string) {
    this.busquedaActivada.emit(textoBusqueda);
  }
}
