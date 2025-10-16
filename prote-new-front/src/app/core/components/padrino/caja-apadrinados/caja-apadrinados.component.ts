import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { Apadrinamiento } from '../../../models/apadrinamiento.model';
import { ApadrinamientoPublico } from '../../../models/apadrinamiento-publico.model';

@Component({
  selector: 'app-caja-apadrinados',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './caja-apadrinados.component.html',
  styleUrl: './caja-apadrinados.component.scss'
})
export class CajaApadrinadosComponent implements OnInit{
@Input() apadrinamientos?: Apadrinamiento[] = [];
@Input() apadrinamientosPublicos: ApadrinamientoPublico[] = [];
apadrinados: ApadrinamientoPublico[] = [];

 urlServidorImgs = environment.apiUrl;

 ngOnInit(): void {
  console.log("Los apadrinamientos publicos son: ", this.apadrinamientosPublicos);

  const vistos = new Set<number>();

  if(this.apadrinamientosPublicos.length === 0 && this.apadrinamientos){
    this.apadrinamientosPublicos= this.apadrinamientos
      .map(a => ({
        id: a.id,
        fechaInicio: a.fechaInicio,
        fechaFin: a.fechaFin,
        estatus: a.estatus,
        fotoAnimal: a.fotoAnimal,
        animalId: a.animalId,
        nombreAnimal: a.nombreAnimal,
        tiempoPadrino: a.tiempoPadrino
        , padrinoPublico: {
          id: a.padrino!.id,
          alias: a.padrino!.alias,
          avatar: a.padrino!.avatar,
          titulo: a.padrino!.titulo,
          logros: a.padrino!.logros
        }
      }));
  }

 this.apadrinados = this.apadrinamientosPublicos.filter(a => {
      return !vistos.has(a.animalId) && vistos.add(a.animalId);
    });
  
 }

get arraySlotsVacios(): any[] {
  const slotsVacios: number = 6 - this.apadrinados.length % 6;
  return slotsVacios < 6 ? Array(slotsVacios).fill(null) : [];
}
}
