import { Component, OnInit } from '@angular/core';
import { AdminPadrinoDetalleCardComponent } from './admin-padrino-detalle-card/admin-padrino-detalle-card.component';
import { Padrino } from '../../../core/models/padrino.model';
import { ActivatedRoute } from '@angular/router';
import { ApadrinamientoService } from '../../../core/services/apadrinamiento.service';
import { AdminModificarPerfilPadrinoComponent } from './admin-modificar-perfil-padrino/admin-modificar-perfil-padrino.component';

@Component({
  selector: 'app-admin-padrino-detalle',
  standalone: true,
  imports: [AdminPadrinoDetalleCardComponent, AdminModificarPerfilPadrinoComponent],
  templateUrl: './admin-padrino-detalle.component.html',
  styleUrl: './admin-padrino-detalle.component.scss'
})
export class AdminPadrinoDetalleComponent implements OnInit {

  public padrino!: Padrino;

  constructor(private readonly route: ActivatedRoute, private readonly padrinoService: ApadrinamientoService) {}

  ngOnInit(): void {
    const idPadrino = this.route.snapshot.paramMap.get('idPadrino');
    if (idPadrino) {
      this.padrinoService.obtenerPadrinos().subscribe({
        next: (data: Padrino[]) => {
          const padrinoEncontrado = data.find(padrino => padrino.id === Number(idPadrino));
          if (padrinoEncontrado) {
            this.padrino = padrinoEncontrado;
            console.log("se ha encontrado padrino: ", padrinoEncontrado);
            
          } else {
            console.error(`No se encontró el padrino con id ${idPadrino}`);
          }
        },
        error: (error) => console.error('Error al cargar el padrino:', error)
      });
    }
  }
  
}
