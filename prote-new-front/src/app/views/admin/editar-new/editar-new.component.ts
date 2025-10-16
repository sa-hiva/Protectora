import { Component, HostListener } from '@angular/core';
import { SelectorAnimalComponent } from "../../../core/components/selector-animal/selector-animal.component";
import { ActivatedRoute } from '@angular/router';
import { AnimalCompleto } from '../../../core/models/animal-completo.model';
import { AnimalService } from '../../../core/services/animal.service';
import { AdminNewsContainerComponent } from "./admin-news-container/admin-news-container.component";
import { AdminFichaNewComponent } from "../../../core/components/admin/admin-ficha-new/admin-ficha-new.component";
import { New } from '../../../core/models/new.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-editar-new',
  standalone: true,
  imports: [SelectorAnimalComponent, AdminNewsContainerComponent, AdminFichaNewComponent, CommonModule],
  templateUrl: './editar-new.component.html',
  styleUrl: './editar-new.component.scss'
})
export class EditarNewComponent {
  selectorVisible = true;
  newsVisibles = false;
  editarNewVisible = false;
    newsFormTouched = false;
  
  animalElegido!: AnimalCompleto;
    listaAnimales: AnimalCompleto[] = [];

     newOriginal ?: New;
    idAnimalOriginal : number = 0;
  
    constructor(private readonly animalService: AnimalService, private readonly route: ActivatedRoute) { };
  
    ngOnInit(): void {
      this.animalService.getAllAnimals().subscribe({
        next: (data) => {
          this.listaAnimales = data;
        },
        error: (error) => {
          console.log("Ha habido un error descargando los animales a modificar", error)
        },
        complete: () => {
          console.log("Ya terminaste de descargar todos los animales en admin/modificar-animal")
        }
      })
    }
  
    elegirAnimal(id: number) {
      this.animalElegido = this.listaAnimales.find((animal) => {
        return animal.id === id; 
      }) as AnimalCompleto;
      this.mostrarElemento('news');
    }
  
      mostrarElemento(datoAMostrar: string): void {
    this.selectorVisible = datoAMostrar === 'selector';
        this.newsVisibles = datoAMostrar === 'news';
    this.editarNewVisible = datoAMostrar === 'editarNew';
    
  }

  
  
    mostrarEditorDeNew(event: { noticia: New; animalId: number }){
      this.newOriginal = event.noticia;
      this.idAnimalOriginal = event.animalId;
      this.newsVisibles = false;
      this.editarNewVisible = true;
    }

      markNewsFormAsTouched(value: boolean){
    this.newsFormTouched = value;
  }

   get noPuedeSalir(): boolean {
    return this.newsFormTouched ;
  }

    @HostListener('window:beforeunload', ['$event'])
    onBeforeUnload(event: Event) {
      if (this.newsFormTouched) {
        if (!confirm('¿Seguro que quieres salir sin guardar los cambios?')) {
          event.preventDefault();
        }
      }
     }

}
