import { Component } from '@angular/core';
import { HeroComponent } from './hero/hero.component';
import { AnimalesComponent } from './animales/animales.component';
import { DonacionesComponent } from './donaciones/donaciones.component';

@Component({
  selector: 'app-index',
  standalone: true,
  imports: [
    HeroComponent,
    AnimalesComponent,
    DonacionesComponent
  ],
  templateUrl: './index.component.html',
  styleUrl: './index.component.scss'
})
export class IndexComponent {


}
