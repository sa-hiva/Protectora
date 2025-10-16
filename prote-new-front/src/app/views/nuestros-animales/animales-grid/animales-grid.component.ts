import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AnimalSimple } from '../../../core/models/animal-simple.model';
import { AnimalCardComponent } from '../../../core/components/animal-card/animal-card.component';

@Component({
  selector: 'app-animales-grid',
  standalone: true,
  imports: [
    CommonModule,
    AnimalCardComponent
  ],
  templateUrl: './animales-grid.component.html',
  styleUrl: './animales-grid.component.scss'
})
export class AnimalesGridComponent {
  @Input() animales!: AnimalSimple[];

  
} 
