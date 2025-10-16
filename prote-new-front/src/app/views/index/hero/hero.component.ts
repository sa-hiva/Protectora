import { Component} from '@angular/core';
import { RouterModule } from '@angular/router';
import { MainButtonComponent } from '../../../core/components/main-button/main-button.component';


@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [MainButtonComponent, RouterModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent{
   
}
