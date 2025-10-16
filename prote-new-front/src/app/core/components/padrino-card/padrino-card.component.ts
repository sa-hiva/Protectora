import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PadrinoPublico } from '../../models/padrino-publico.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-padrino-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './padrino-card.component.html',
  styleUrl: './padrino-card.component.scss'
})
export class PadrinoCardComponent {
  @Input() padrino!: PadrinoPublico;
  @Input() nombre!: string;
  @Input() tiempoPadrino!: string;
  @Input() finalizado: boolean = false;

   urlServidorImgs = environment.apiUrl;
}
