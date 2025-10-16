import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchbarComponent } from '../../../core/components/searchbar/searchbar.component';
import { AdminApadrinamietosCardContainerComponent } from "../../../core/components/admin/admin-apadrinamietos-card-container/admin-apadrinamietos-card-container.component";

@Component({
  selector: 'app-apadrinamientos',
  standalone: true,
  imports: [CommonModule, SearchbarComponent, AdminApadrinamietosCardContainerComponent],
  templateUrl: './apadrinamientos.component.html',
  styleUrl: './apadrinamientos.component.scss'
})
export class ApadrinamientosComponent {

  textoBusqueda: string = '';

  buscar(texto : string){
    this.textoBusqueda = texto;
  }
  
}
