import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AnimalCompleto } from '../../../../core/models/animal-completo.model';
import { CommonModule } from '@angular/common';
import { New } from '../../../../core/models/new.model';
import { MainButtonComponent } from '../../../../core/components/main-button/main-button.component';
import { Router } from '@angular/router';
import { AnimalService } from '../../../../core/services/animal.service';

@Component({
  selector: 'app-admin-news-container',
  standalone: true,
  
  imports: [CommonModule, MainButtonComponent],
  templateUrl: './admin-news-container.component.html',
  styleUrl: './admin-news-container.component.scss'
})
export class AdminNewsContainerComponent {
  @Input() animal !: AnimalCompleto;
  @Output() newAEditar =  new EventEmitter<{ noticia: New; animalId: number }>();
  @Output() atras = new EventEmitter<void>();

  editarNew(noticia: New, animalId: number) {
    this.newAEditar.emit({ noticia, animalId });
  }

  constructor(private readonly router: Router, private readonly animalService : AnimalService) {}

  irANuevaNew(animalId: number) {
    console.log("Vamos a añadir una nueva new para el animal con ID:", animalId);
    this.router.navigate(['admin/nueva-new'], { queryParams: { animalId } });
  }

  eliminarNew(noticia: New) :void{
    console.log("Vamos a eliminar la new con ID:", noticia.id);
    if (noticia.id) {
      const index = this.animal.news.indexOf(noticia);
      console.log("hola");
      this.animalService.eliminarNew(noticia.id).subscribe({
        
        next: () => {
          console.log("New eliminada con éxito");
          this.animal.news.splice(index, 1);
        }, 
        error: (error) => {
          console.error("Error al eliminar la new", error); 
        },
        complete: () => {
          console.log("Petición completada");
        }
    });
  } else {
    console.error("No se puede eliminar una new sin ID");
  }
}

volverAtras() {
  this.atras.emit();
}
  
  
}
