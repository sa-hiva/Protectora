import { Component, Input} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimalCompleto } from '../../models/animal-completo.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-mini-animal-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mini-animal-card.component.html',
  styleUrl: './mini-animal-card.component.scss'
})
export class MiniAnimalCardComponent {

  urlServidorImgs = environment.apiUrl;

@Input() animal?: AnimalCompleto;
@Input () pagina?: string;

}
