import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { MainButtonComponent } from '../../../core/components/main-button/main-button.component';

@Component({
  selector: 'app-animales',
  standalone: true,
  imports: [MainButtonComponent, RouterModule],
  templateUrl: './animales.component.html',
  styleUrl: './animales.component.scss'
})
export class AnimalesComponent {

  constructor(private readonly router: Router) { }

  navigateToAnimals() {
    this.router.navigate(['nuestros-animales']);
  }
}
