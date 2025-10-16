import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ResumenDatosPadrinoComponent } from "../../resumen-datos-padrino/resumen-datos-padrino.component";
import { ApadrinamientoCardComponent } from "../../apadrinamiento-card/apadrinamiento-card.component";
import { Padrino } from '../../../../models/padrino.model';
import { CommonModule } from '@angular/common';
import { Apadrinamiento } from '../../../../models/apadrinamiento.model';

@Component({
  selector: 'app-eliminar-apadrinamientos',
  standalone: true,
  imports: [ResumenDatosPadrinoComponent, ApadrinamientoCardComponent, CommonModule],
  templateUrl: './eliminar-apadrinamientos.component.html',
  styleUrl: './eliminar-apadrinamientos.component.scss'
})
export class EliminarApadrinamientosComponent implements OnInit {
  @Input() padrino!: Padrino;
  @Output() apadrinamientosActualizados = new EventEmitter<Apadrinamiento[]>();
  apadrinamientos : Apadrinamiento[] = [];

  ngOnInit(): void{
    this.apadrinamientos = this.padrino.apadrinamientos.filter(apadrinamiento => apadrinamiento.estatus !== "finalizado");
  }

  actualizarApadrinamientos(apadrinamientos: Apadrinamiento[]){
    this.apadrinamientosActualizados.emit(apadrinamientos);
    this.apadrinamientos = this.padrino.apadrinamientos.filter(apadrinamiento => apadrinamiento.estatus !== "finalizado");
  }
}
