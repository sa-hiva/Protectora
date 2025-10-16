import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  constructor(private readonly router: Router) {}

goToHome(){
  this.router.navigate(['/']);
}


// navigateToAnimals(especie: string) {
//   const queryParams = { especie: especie };

//  la navegacion antigua this.router.navigate(['/nuestros-animales'], {
//     queryParams: queryParams,
//     // skipLocationChange: true // Esto evita que los parámetros se muestren en la URL
//   });
// }

}
