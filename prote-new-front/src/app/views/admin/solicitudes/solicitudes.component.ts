import { Component } from '@angular/core';
import { AdminSolicitudCardContainerComponent } from "../../../core/components/admin/admin-solicitud-card-container/admin-solicitud-card-container.component";
import { SearchbarComponent } from "../../../core/components/searchbar/searchbar.component";

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [AdminSolicitudCardContainerComponent, SearchbarComponent],
  templateUrl: './solicitudes.component.html',
  styleUrl: './solicitudes.component.scss'
})
export class SolicitudesComponent {

  textoBusqueda: string = '';

  buscar(texto : string){
    this.textoBusqueda = texto;
  }

}
