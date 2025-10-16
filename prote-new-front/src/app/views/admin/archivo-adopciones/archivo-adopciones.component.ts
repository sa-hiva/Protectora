import { Component } from '@angular/core';
import { TablaHistorialComponent } from "./tabla-historial/tabla-historial.component";

@Component({
  selector: 'app-archivo-adopciones',
  standalone: true,
  imports: [TablaHistorialComponent],
  templateUrl: './archivo-adopciones.component.html',
  styleUrl: './archivo-adopciones.component.scss'
})
export class ArchivoAdopcionesComponent {

}
