import { Component, Input, OnInit } from '@angular/core';
import { PadrinoCardComponent } from "../../../core/components/padrino-card/padrino-card.component";
import { CommonModule } from '@angular/common';
import { ContenedorScrollComponent } from "../../../core/components/padrino/contenedor-scroll/contenedor-scroll.component";
import { AnimalCompleto } from '../../../core/models/animal-completo.model';
import { RouterLink } from '@angular/router';
import { ApadrinamientoPublico } from '../../../core/models/apadrinamiento-publico.model';
import { PadrinoPublico } from '../../../core/models/padrino-publico.model';

@Component({
  selector: 'app-padrinos',
  standalone: true,
  imports: [PadrinoCardComponent, PadrinoCardComponent, CommonModule, ContenedorScrollComponent, RouterLink],
  templateUrl: './padrinos.component.html',
  styleUrl: './padrinos.component.scss'
})
export class PadrinosComponent implements OnInit{
  @Input() apadrinamientos: ApadrinamientoPublico[] = [];
  @Input() animal!: AnimalCompleto;
  mostrarFichaPadrino: boolean = false;
  padrinoFicha?: PadrinoPublico;

  apadrinamientosFiltrados: ApadrinamientoPublico[] = [];

  ngOnInit(): void {
    const apadrinamientosPorPadrino = new Map<number, ApadrinamientoPublico>();
  
    for (const apadrinamiento of this.apadrinamientos) {
      const existente = apadrinamientosPorPadrino.get(apadrinamiento.padrinoPublico.id);
      
      if (!existente || (existente.estatus === 'finalizado' && apadrinamiento.estatus !== 'finalizado')) {
        // Primera vez que vemos este padrino o actualizamos el padrino si el estatus cambia
        apadrinamientosPorPadrino.set(apadrinamiento.padrinoPublico.id, apadrinamiento);
      }
    }

  this.apadrinamientosFiltrados = Array.from(apadrinamientosPorPadrino.values());
  this.apadrinamientosFiltrados.sort((a, b) => {
    const esActivoA = a.estatus !== 'finalizado';
    const esActivoB = b.estatus !== 'finalizado';
  
    if (esActivoA === esActivoB) return 0; // Ambos iguales, no cambia orden
    return esActivoA ? -1 : 1; // Activo primero
  });
  
}

  

  verPerfilPadrino(padrino: PadrinoPublico) {
  this.padrinoFicha = padrino;
  this.mostrarFichaPadrino = true;
  }

  cerrarPerfilPadrino() {
    this.mostrarFichaPadrino = false;
    this.padrinoFicha = undefined;
  }

}
