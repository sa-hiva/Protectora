import { Component } from '@angular/core';
import { DonacionCardsContainerComponent } from '../../../core/components/donacion-cards-container/donacion-cards-container.component';

@Component({
  selector: 'app-donaciones',
  standalone: true,
  imports: [
    DonacionCardsContainerComponent
],
  templateUrl: './donaciones.component.html',
  styleUrl: './donaciones.component.scss'
})
export class DonacionesComponent {

}
