import { CommonModule } from '@angular/common';
import { Component, Input} from '@angular/core';
import { AnimalSimple } from '../../models/animal-simple.model';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-animal-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './animal-card.component.html',
  styleUrl: './animal-card.component.scss'
})
export class AnimalCardComponent{

  @Input() animal !: AnimalSimple;

   urlServidorImgs = environment.apiUrl;

  constructor(private readonly router: Router) { }

}
