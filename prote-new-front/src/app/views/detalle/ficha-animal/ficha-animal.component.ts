import { Component, Input } from '@angular/core';
import { AnimalCompleto } from '../../../core/models/animal-completo.model';
import { CommonModule } from '@angular/common';
import { AboutComponent } from "./about/about.component";
import { CarruselComponent } from './carrusel/carrusel.component';


@Component({
  selector: 'app-ficha-animal',
  standalone: true,
  imports: [CommonModule, AboutComponent, CarruselComponent],
  templateUrl: './ficha-animal.component.html',
  styleUrl: './ficha-animal.component.scss'
})
export class FichaAnimalComponent {
  @Input() animal!: AnimalCompleto;
  
}
