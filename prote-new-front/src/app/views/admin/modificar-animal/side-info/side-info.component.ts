import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AnimalCompleto } from '../../../../core/models/animal-completo.model';
import { CommonModule } from '@angular/common';
import { MiniAnimalCardComponent } from "../../../../core/components/mini-animal-card/mini-animal-card.component";

@Component({
  selector: 'app-side-info',
  standalone: true,
  imports: [CommonModule, MiniAnimalCardComponent],
  templateUrl: './side-info.component.html',
  styleUrl: './side-info.component.scss'
})
export class SideInfoComponent implements OnInit {
  @Input() listaAnimales: AnimalCompleto[] = [];
  @Input() animalPreElegido: AnimalCompleto | undefined;
  @Output() elementoMarcado = new EventEmitter<string>(); 
  @Output() idSeleccionado = new EventEmitter<number>();
  datoAMostrar: string = '';
  idElegido: number = 0;
  animalElegido?: AnimalCompleto;

  ngOnInit(): void {
    if(this.animalPreElegido){
      this.animalElegido = this.animalPreElegido;
    }
}

  checkboxCambiado(elementoAMostrar: string, event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked) {
      this.datoAMostrar = elementoAMostrar;
      this.elementoMarcado.emit(this.datoAMostrar);
    }
  }

  seleccionarAnimal(event: Event){
    console.log("Llegaste aquí");
    this.idElegido = Number((event.target as HTMLSelectElement).value);
    this.animalElegido = this.listaAnimales.find(animal => animal.id === this.idElegido);
    console.log(this.idElegido);
    this.idSeleccionado.emit(this.idElegido);
    
  }
}
