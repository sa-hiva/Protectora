import { Component } from '@angular/core';
import { DonacionCardsContainerComponent } from '../../core/components/donacion-cards-container/donacion-cards-container.component';

@Component({
  selector: 'app-pagina-donaciones',
  standalone: true,
  imports: [DonacionCardsContainerComponent],
  templateUrl: './pagina-donaciones.component.html',
  styleUrl: './pagina-donaciones.component.scss'
})
export class PaginaDonacionesComponent {

}
