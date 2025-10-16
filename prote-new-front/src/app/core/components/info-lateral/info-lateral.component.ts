import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MiniAnimalCardComponent } from '../mini-animal-card/mini-animal-card.component';
import { AnimalCompleto } from '../../models/animal-completo.model';

@Component({
  selector: 'app-info-lateral',
  standalone: true,
  imports: [CommonModule, MiniAnimalCardComponent],
  templateUrl: './info-lateral.component.html',
  styleUrl: './info-lateral.component.scss'
})
export class InfoLateralComponent {
  @Input() origen: string = 'adopcion'
  @Input() animalElegido?: AnimalCompleto;


}
