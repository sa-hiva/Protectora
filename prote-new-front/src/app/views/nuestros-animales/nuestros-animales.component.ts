import { Component, OnInit } from '@angular/core';
import { SideNavComponent } from "./side-nav/side-nav.component";
import { AnimalesGridComponent } from "./animales-grid/animales-grid.component";
import { ActivatedRoute, Params, RouterModule } from '@angular/router';
import { AnimalService } from '../../core/services/animal.service';
import { AnimalSimple } from '../../core/models/animal-simple.model';
import { FiltroAnimal } from '../../core/models/filtro-animal.model';
import { MainButtonComponent } from '../../core/components/main-button/main-button.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-nuestros-animales',
  standalone: true,
  imports: [SideNavComponent, AnimalesGridComponent, MainButtonComponent, RouterModule, CommonModule],
  templateUrl: './nuestros-animales.component.html',
  styleUrl: './nuestros-animales.component.scss'
})
export class NuestrosAnimalesComponent implements OnInit {

  animalesSimples!: AnimalSimple[];
  animalesFiltrados !: AnimalSimple[];
  animalesMostrados : AnimalSimple[] = [];
  textoBusqueda: string = '';
  paginaActual: number = 1;
  elementosPorPagina: number = 8; 

  constructor(private readonly animalService: AnimalService, private readonly route: ActivatedRoute) { };

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {
      this.animalService.getAllAnimals().subscribe({
        next: () => {
          this.animalesSimples = this.animalService.animalesSimples;
          this.adaptToRoute(params);
        },
        error: (error) => {
          console.log("Error con los animales simples: ", error);
        },
        complete: () => {
          console.log("Estos son todos tus animales simples en nuestros-animales component");
        }
      });

    });
  }

  // Trabajar con la ruta:
  adaptToRoute(params: Params): void {
    this.limpiarFiltros(); // Limpiamos el array antes de agregar nuevos valores
    const especie = params['especie']; // Obtienes el valor del parámetro 'especie'
    if (especie) {
      this.filtrosActivos.especie.push(especie);
    }
    this.filtrarAnimales(this.filtrosActivos);
    this.reiniciarPaginacion(); // Reinicia la paginación al cargar
  }

  filtrosActivos: FiltroAnimal = {
    especie: [],
    sexo: [],
    rangoEdad: [],
    size: [],
    actividad: [],
    necesidades: [],
    otros: []
  }

  limpiarFiltros(): void {
    this.filtrosActivos.especie = [];
    this.filtrosActivos.sexo = [];
    this.filtrosActivos.rangoEdad = [];
    this.filtrosActivos.size = [];
    this.filtrosActivos.actividad = [];
    this.filtrosActivos.necesidades = [];
    this.filtrosActivos.otros = [];
  }

  filtrarAnimales(filtros: FiltroAnimal): void {
    this.filtrosActivos = filtros;
    this.animalesFiltrados = this.animalesSimples.filter(animal => {
      return (
        (filtros?.especie?.length === 0 || filtros?.especie?.includes(animal.especie)) &&
        (filtros?.sexo?.length === 0 || filtros?.sexo?.includes(animal.sexo)) &&
        (filtros?.rangoEdad?.length === 0 || filtros?.rangoEdad?.includes(animal.rangoEdad)) &&
        (filtros?.size?.length === 0 || filtros?.size?.includes(animal.size)) &&
        (filtros?.actividad?.length === 0 || filtros?.actividad?.includes(animal.actividad)) &&
        (filtros?.necesidades?.length === 0 || filtros?.necesidades?.some(necesidad => animal.necesidades?.includes(necesidad))) &&
        (filtros?.otros?.length === 0 || filtros?.otros?.some(otro => animal.otros?.includes(otro))) &&
        (animal.nombre.toLowerCase().includes(this.textoBusqueda.toLowerCase()) ||
        animal.raza.toLowerCase().includes(this.textoBusqueda.toLowerCase()) ||
        animal.especie.toLowerCase().includes(this.textoBusqueda.toLowerCase()))
      );
    }
    );
    this.reiniciarPaginacion(); // Reinicia la paginación al filtrar

  };

  buscar(textoBusqueda: string) {
    this.textoBusqueda = textoBusqueda;
    this.filtrarAnimales(this.filtrosActivos);
  }

  cargarMas(){
    const inicio = this.elementosPorPagina * (this.paginaActual - 1);
    const fin = inicio + this.elementosPorPagina;

    this.animalesMostrados = this.animalesMostrados.concat([...this.animalesFiltrados.slice(inicio, fin)]);
    this.paginaActual++;

  }

  reiniciarPaginacion(){
    this.animalesMostrados = this.animalesFiltrados.slice(0, this.elementosPorPagina);
    this.paginaActual = 2;
  }

  get limitePaginacion() : boolean{
    return this.animalesMostrados?.length >= this.animalesFiltrados?.length;
  }
}

