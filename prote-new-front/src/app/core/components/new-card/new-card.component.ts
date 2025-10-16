import { Component, Input } from '@angular/core';
import { New } from '../../models/new.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-new-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './new-card.component.html',
  styleUrl: './new-card.component.scss'
})
export class NewCardComponent {
@Input() new!: New;
@Input() last: boolean = false;
}
