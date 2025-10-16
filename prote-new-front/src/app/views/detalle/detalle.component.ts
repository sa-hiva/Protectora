import { Component, OnInit} from '@angular/core';
import { AnimalCompleto } from '../../core/models/animal-completo.model';
import { FichaAnimalComponent } from "./ficha-animal/ficha-animal.component";
import { PadrinosComponent } from './padrinos/padrinos.component';
import { NewsComponent } from './news/news.component';
import { ActivatedRoute, Router } from '@angular/router';
import { AnimalService } from '../../core/services/animal.service';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil, switchMap, map } from 'rxjs';

@Component({
  selector: 'app-detalle',
  standalone: true,
  imports: [FichaAnimalComponent, PadrinosComponent, NewsComponent, CommonModule],
  templateUrl: './detalle.component.html',
  styleUrl: './detalle.component.scss'
})


export class DetalleComponent implements OnInit{

  animalId !: number;
  animal ?: AnimalCompleto;

  private readonly destroy$ = new Subject<void>(); 

  constructor(private readonly route: ActivatedRoute, private readonly router: Router, private readonly animalService: AnimalService) { };
  
ngOnInit(): void {
  this.route.paramMap
    .pipe(
      takeUntil(this.destroy$),
      switchMap(params => {
        const idAnimal = Number(params.get('idAnimal'));
        const nombreAnimal = params.get('nombreAnimal') ?? '';
        this.animalId = idAnimal;

        // Traemos todos los animales cuando cambien los parámetros
        return this.animalService.getAllAnimals().pipe(
          map(animales => ({ animales, idAnimal, nombreAnimal }))
        );
      })
    )
    .subscribe({
      next: ({ animales, idAnimal, nombreAnimal }) => {
        const animalEncontrado = animales.find(animal => animal.id === idAnimal);

        if (!animalEncontrado) {
          console.error("No se encontró el animal con ID", idAnimal);
          this.router.navigate(['/nuestros-animales']);
          return;
        }

        if (nombreAnimal.length > 0 && animalEncontrado.nombre !== nombreAnimal) {
          console.warn(`La ID y el nombre del animal no coinciden: esperado '${animalEncontrado.nombre}', recibido '${nombreAnimal}'`);
          this.router.navigate(['/nuestros-animales']);
          return;
        }

        this.animal = animalEncontrado;
        console.log("Animal encontrado con ID", this.animal.id);
      },
      error: (error) => {
        console.error("Error al cargar los animales:", error);
        this.router.navigate(['/nuestros-animales']);
      }
    });
}

ngOnDestroy(): void {
  this.destroy$.next();
  this.destroy$.complete();
}

}
