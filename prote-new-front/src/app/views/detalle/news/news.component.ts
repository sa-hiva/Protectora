import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimalCompleto } from '../../../core/models/animal-completo.model';
import { New } from '../../../core/models/new.model';
import { NewCardComponent } from "../../../core/components/new-card/new-card.component";

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule, NewCardComponent],
  templateUrl: './news.component.html',
  styleUrl: './news.component.scss'
})
export class NewsComponent {
@Input() animal!: AnimalCompleto;

get news(): New[]{
  return this.animal.news.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
}

}
