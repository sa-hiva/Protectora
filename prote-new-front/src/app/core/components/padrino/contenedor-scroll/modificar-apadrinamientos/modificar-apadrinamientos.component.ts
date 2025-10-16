import { Component, Input, OnInit } from '@angular/core';
import { Padrino } from '../../../../models/padrino.model';
import { ResumenDatosPadrinoComponent } from "../../resumen-datos-padrino/resumen-datos-padrino.component";
import { ApadrinamientoCardComponent } from "../../apadrinamiento-card/apadrinamiento-card.component";
import { CommonModule } from '@angular/common';
import { Apadrinamiento } from '../../../../models/apadrinamiento.model';

@Component({
  selector: 'app-modificar-apadrinamientos',
  standalone: true,
  imports: [ResumenDatosPadrinoComponent, ApadrinamientoCardComponent, CommonModule],
  templateUrl: './modificar-apadrinamientos.component.html',
  styleUrl: './modificar-apadrinamientos.component.scss'
})
export class ModificarApadrinamientosComponent implements OnInit {
@Input() padrino!: Padrino;
apadrinamientos : Apadrinamiento[] = [];

ngOnInit(): void{
  this.apadrinamientos = this.padrino.apadrinamientos.filter(apadrinamiento => apadrinamiento.estatus !== "finalizado");
}
}
