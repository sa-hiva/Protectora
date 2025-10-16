import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { AnimalCompleto } from '../../../models/animal-completo.model';
import { PreviewImgComponent } from "../../preview-img/preview-img.component";
import { CommonModule } from '@angular/common';
import { AbstractControl, FormsModule } from '@angular/forms';
import { FichaAnimal } from '../../../models/ficha-animal.model';
import { AnimalService } from '../../../services/animal.service';
import { RouterModule } from '@angular/router';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-admin-ficha-animal',
  standalone: true,
  imports: [PreviewImgComponent, CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-ficha-animal.component.html',
  styleUrl: './admin-ficha-animal.component.scss'
})
export class AdminFichaAnimalComponent implements OnChanges, OnInit {
  @Input() animal?: AnimalCompleto;
  procesoAddEnd: boolean = false;
  procesoEditEnd: boolean = false;
  @Output() volverAEditar = new EventEmitter<void>()
  @Output() formTouched = new EventEmitter<boolean>();
  @Output() atras = new EventEmitter<void>();
  
  fechaHoy = new Date().toISOString().split('T')[0];
  fotos: string[] = [];
  
  constructor(private readonly animalService : AnimalService) { };

  urlServidorImgs = environment.apiUrl;

  fichaNueva: FichaAnimal = {
    nombre: '',
    especie: '',
    raza: '',
    size: '',
    descripcion: '',
    sexo: '',
    esterilizado: false,
    fechaNacimiento: '',
    fechaEntrada: '',
    actividad: '',
    necesitaPadrinos: false,
    necesitaFamilia: false,
    necesidadesEspeciales: false,
    licencia: false,
    fotos: [],
    fotoPrincipal: ''
  };

  preRellenarFormulario() {
    this.fichaNueva.nombre = this.animal?.nombre ?? '';
    this.fichaNueva.especie = this.animal?.especie ?? '';
    this.fichaNueva.raza = this.animal?.raza ?? '';
    this.fichaNueva.sexo = this.animal?.sexo ?? '';
    this.fichaNueva.size = this.animal?.size ?? '';
    this.fichaNueva.descripcion = this.animal?.descripcion ?? '';
    this.fichaNueva.esterilizado = this.animal?.esterilizado || false;
    this.fichaNueva.fechaNacimiento = this.animal?.fechaNacimiento ?? '';
    this.fichaNueva.fechaEntrada = this.animal?.fechaEntrada ?? '';
    this.fichaNueva.actividad = this.animal?.actividad ?? '';
    this.fichaNueva.necesitaPadrinos = this.animal?.necesitaPadrinos || false;
    this.fichaNueva.necesitaFamilia = this.animal?.necesitaFamilia || false;
    this.fichaNueva.necesidadesEspeciales = this.animal?.necesidadesEspeciales || false;
    this.fichaNueva.necesidadesEspecialesTexto = this.animal?.necesidadesEspecialesTexto ?? '';
    this.fichaNueva.licencia = this.animal?.licencia || false; 
    this.fotos = this.animal?.fotos?.flatMap(foto => foto.src? [foto.src] : []) || [];
    this.fichaNueva.fotoPrincipal = this.animal?.fotoPrincipal?.src ?? '';
  }

  ngOnInit(): void {

    this.procesoAddEnd = false;
    this.procesoEditEnd = false;
    
    this.preRellenarFormulario();
    console.log(this.fichaNueva);
  }

  ngOnChanges(): void {
    this.preRellenarFormulario();
    if (this.animal?.fotos?.length) {
      this.fotos = this.animal.fotos.map((foto) => foto.src);
    }    
  }

  enviarFormulario(fichaAnimalForm: any) {

    if(fichaAnimalForm.invalid){
      Object.values(fichaAnimalForm.controls).forEach((control) =>{
        (control as AbstractControl).markAsTouched();
      }); 
      return;
    }

    console.log("Este es el formulario que se va a enviar:", fichaAnimalForm.value);
    this.procesarFormularioFront();  
  }


  procesarFormularioFront() {
    this.fichaNueva.fotos = this.fotos.filter(foto => foto !== this.fichaNueva.fotoPrincipal);
    if(!this.animal){
      console.log("Este es el animal que se va a crear:", this.fichaNueva);
      

      this.animalService.crearAnimal(this.fichaNueva).subscribe({
        next: (data) => {
          console.log('Estás en la parte de data y esta es la data', data);
          this.animal = data;
          
          this.procesoAddEnd = true;
          this.formTouched.emit(false);
        },
        error: (error) => {
          console.log("Ha habido un error creando el animal", error);
        },
        complete: () => {
          console.log("Ya terminaste de crear el animal");
        }
      });
    }else{
      this.animal.nombre = this.fichaNueva.nombre;
      this.animal.especie = this.fichaNueva.especie;
      this.animal.raza = this.fichaNueva.raza;      
      this.animal.sexo = this.fichaNueva.sexo;
      this.animal.size = this.fichaNueva.size;
      this.animal.descripcion = this.fichaNueva.descripcion;
      this.animal.esterilizado = this.fichaNueva.esterilizado;
      this.animal.fechaNacimiento = this.fichaNueva.fechaNacimiento;
      this.animal.fechaEntrada = this.fichaNueva.fechaEntrada;
      this.animal.actividad = this.fichaNueva.actividad;      
      this.animal.necesitaPadrinos = this.fichaNueva.necesitaPadrinos;
      this.animal.necesitaFamilia = this.fichaNueva.necesitaFamilia;
      this.animal.licencia = this.fichaNueva.licencia;
      this.animal.necesidadesEspeciales = this.fichaNueva.necesidadesEspeciales;
      this.animal.necesidadesEspecialesTexto = this.fichaNueva.necesidadesEspecialesTexto;
      this.animal.fotos = this.fichaNueva.fotos.map(foto => ({src: foto, alt: 'Foto de ' + this.fichaNueva.nombre}));
      this.animal.fotoPrincipal = {src: this.fichaNueva.fotoPrincipal, alt: 'Foto principal de ' + this.fichaNueva.nombre};


      console.log('este es el animal editado:' , this.animal);

      this.animalService.modificarAnimal(this.animal).subscribe({
        next: (data) => {
          console.log('Estás en la parte de data y esta es la data', data);
          this.procesoEditEnd = true;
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
  }
  
  resetearPaginaEdicion(){
    this.procesoEditEnd = false;
    this.procesoAddEnd = false;
    this.volverAEditar.emit();
  }


  subirFotos(event: Event) {
    const input = event.target as HTMLInputElement;

    if (input?.files) {
      const filesArray = Array.from(input.files);

      filesArray.forEach((file) => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();

          reader.onload = (e: ProgressEvent<FileReader>) => {
            const imgSrc = e.target!.result as string;
            this.fotos.push(imgSrc);
          };
          reader.readAsDataURL(file);
        }
      });
    }
  }

  subirFotoPrincipal(event: Event){
    const input = event.target as HTMLInputElement;

    if (input?.files && input.files.length > 0) {
      const file = input.files[0]; // Tomar solo el primer archivo
  
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
  
        reader.onload = (e: ProgressEvent<FileReader>) => {
          this.fichaNueva.fotoPrincipal = e.target!.result as string; // Guardar la foto principal
        };
  
        reader.readAsDataURL(file);
      }
    }

  }


  

  eliminarImagen(index:number){
    this.fotos.splice(index, 1);
    this.markFormAsTouched();
  }

  markFormAsTouched() {
    this.formTouched.emit(true);
  }

  
volverAtras() {
  this.atras.emit();
}
}
