import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { New } from '../../../models/new.model';
import { AnimalCompleto } from '../../../models/animal-completo.model';
import { CommonModule } from '@angular/common';
import { AnimalService } from '../../../services/animal.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';  // Importar ActivatedRoute
import { AbstractControl, FormsModule } from '@angular/forms';
import { NewABackend } from '../../../models/newABackend.model';

@Component({
  selector: 'app-admin-ficha-new',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-ficha-new.component.html',
  styleUrl: './admin-ficha-new.component.scss'
})
export class AdminFichaNewComponent implements OnInit {
  @Input() newOriginal?: New;
  @Input() idAnimalOriginal?: number | null;
  idAnimalModificado?: number;
  animalOriginal?: AnimalCompleto;
  animalModificado?: AnimalCompleto;
  listaAnimales: AnimalCompleto[] = [];
  fechaHoy = new Date().toISOString().split('T')[0];
  @Output() volverANews = new EventEmitter<number>();
  @Output() formTouched = new EventEmitter<boolean>();

  //Nueva instancia de New
  newNueva: New = {
    titular: '',
    fecha: '',
    texto: ''
  }
  newABackend = {} as NewABackend;

  //Variables del formulario
  animalIdForm?: number | null;
  titularForm?: string;
  fechaForm?: string;
  descripcionForm?: string;
  procesoAddEnd: boolean = false;
  procesoEditEnd: boolean = false;

  constructor(private readonly animalService: AnimalService, private readonly route: ActivatedRoute, private readonly router: Router) { }

  ngOnInit(): void {

    this.procesoAddEnd = false;
    this.procesoEditEnd = false;
    // Obtener el parámetro de la URL
    this.route.queryParams.subscribe(params => {
      if (params['animalId']) {
        this.idAnimalOriginal = +params['animalId']; // Convertimos a número
      }
    });

    // Descargar la lista de animales
    this.animalService.getAllAnimals().subscribe({
      next: (data) => {
        this.listaAnimales = data;
        this.animalOriginal = this.listaAnimales.find(animal => animal.id === this.idAnimalOriginal);
      },
      error: (error) => {
        console.log("Ha habido un error descargando los animales a modificar", error);
      },
      complete: () => {
        console.log("Ya terminaste de descargar todos los animales en admin/modificar-animal");
      }
    });
    this.preRellenarFormulario();
  }

  //Variables para la gestión del formulario
  errorEncontrarAnimal: boolean = false;



  enviarFormulario(fichaNewForm: any) {

    this.validarFormulario(fichaNewForm);
    this.procesarFormularioFront();
    this.rellenarNewABackend();

    this.animalService.actualizarNews(this.newABackend).subscribe({
      next: (data) => {
        console.log('Estás en la parte de data y esta es la data', data);
        if (!this.newOriginal && this.animalModificado) {
          this.animalModificado.news.push(data);
          this.animalModificado.news.sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha));
          this.procesoAddEnd = true;
        } else if (this.newOriginal && this.animalModificado) {
          this.procesoEditEnd = true;
        }
        this.formTouched.emit(false);

      },
      error: (error) => {
        console.log("Ha habido un error modificando el animal", error);
      },
      complete: () => {
        console.log("Ya terminaste de modificar el animal");
      }
    });

  }

  //Métodos extraídos
  private preRellenarFormulario() {
    this.animalIdForm = this.idAnimalOriginal;
    this.titularForm = this.newOriginal ? this.newOriginal.titular : '';
    this.fechaForm = this.newOriginal ? this.newOriginal.fecha : this.fechaHoy;
    this.descripcionForm = this.newOriginal ? this.newOriginal.texto : '';
  }

  private validarFormulario(fichaNewForm: any) {
    if (fichaNewForm.invalid) {
      Object.values(fichaNewForm.controls).forEach((control) => {
        (control as AbstractControl).markAsTouched();
      });
    }
  }

  private procesarFormularioFront() {
    this.animalModificado = this.listaAnimales.find(animal => animal.id === Number(this.animalIdForm)) as AnimalCompleto;

    if (!this.newOriginal) {
      this.newNueva.titular = this.titularForm!;
      this.newNueva.texto = this.descripcionForm!;
      this.newNueva.fecha = this.fechaForm!;

    } else {
      this.newOriginal.titular = this.titularForm!;
      this.newOriginal.texto = this.descripcionForm!;
      this.newOriginal.fecha = this.fechaForm!;
    }

  }

  private rellenarNewABackend() {
    this.newABackend.texto = this.descripcionForm!;
    if (this.animalModificado) {
      this.newABackend.animal = this.animalModificado;
    }
    this.newABackend.titular = this.titularForm!;
    this.newABackend.fecha = this.fechaForm!;

    if (this.newOriginal) {
      this.newABackend.id = this.newOriginal.id;
    }

    console.log("Este es el modelo que se está enviando al backend", this.newABackend);
  }

  
  //SALIR DEL COMPONENTE
  resetearPagina() {
    this.animalOriginal = undefined;
    this.newOriginal = undefined;

    this.procesoAddEnd = false;
    this.procesoEditEnd = false;

    this.preRellenarFormulario();
  }

  volverANewsDeAnimal() {
    if (this.idAnimalOriginal) {
      this.volverANews.emit(this.idAnimalOriginal);
    }
  }

  markFormAsTouched() {
    this.formTouched.emit(true);
  }
}
