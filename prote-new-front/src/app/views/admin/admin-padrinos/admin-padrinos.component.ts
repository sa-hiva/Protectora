import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SearchbarComponent } from '../../../core/components/searchbar/searchbar.component';
import { AdminPadrinosCardsContainerComponent } from '../../../core/components/admin/admin-padrinos-cards-container/admin-padrinos-cards-container.component';

@Component({
  selector: 'app-admin-padrinos',
  standalone: true,
  imports: [CommonModule, SearchbarComponent, AdminPadrinosCardsContainerComponent],
  templateUrl: './admin-padrinos.component.html',
  styleUrl: './admin-padrinos.component.scss'
})
export class AdminPadrinosComponent {
  
  textoBusqueda: string = '';

  buscar(texto : string){
    this.textoBusqueda = texto;
  }
}
