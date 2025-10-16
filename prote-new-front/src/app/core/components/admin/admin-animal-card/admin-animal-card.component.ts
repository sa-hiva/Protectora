import { Component, Input } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { AnimalCompleto } from '../../../models/animal-completo.model';

@Component({
  selector: 'app-admin-animal-card',
  standalone: true,
  imports: [],
  templateUrl: './admin-animal-card.component.html',
  styleUrl: './admin-animal-card.component.scss'
})
export class AdminAnimalCardComponent {
    urlServidorImgs = environment.apiUrl;
  
  @Input() animal!: AnimalCompleto;

}
