import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-searchbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './searchbar.component.html',
  styleUrl: './searchbar.component.scss'
})
export class SearchbarComponent {
  @Input() origen?: string = 'animales';
  @Output() busquedaRealizada = new EventEmitter<string>();

  textoBusqueda: string = '';


  lanzarTerminoBusqueda() : void {
    this.busquedaRealizada.emit(this.textoBusqueda);
  }

}
