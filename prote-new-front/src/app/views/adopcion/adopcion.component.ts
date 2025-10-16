import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild} from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { InfoLateralComponent } from "../../core/components/info-lateral/info-lateral.component";
import { AnimalCompleto } from '../../core/models/animal-completo.model';
import { AnimalService } from '../../core/services/animal.service';
import { StepperComponent } from "./stepper/stepper.component";
import { FormDatosComponent } from "./form-datos/form-datos.component";
import { FormLifestyleComponent } from "./form-lifestyle/form-lifestyle.component";
import { FormExperienciaComponent } from "./form-experiencia/form-experiencia.component";
import { FormViviendaComponent } from "./form-vivienda/form-vivienda.component";
import { CommonModule } from '@angular/common';
import { Solicitud } from '../../core/models/solicitud.model';
import { AdopcionService } from '../../core/services/adopcion.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Rive } from '@rive-app/canvas';

@Component({
  selector: 'app-adopcion',
  standalone: true,
  imports: [InfoLateralComponent, StepperComponent, FormDatosComponent, FormLifestyleComponent, FormExperienciaComponent, FormViviendaComponent,
    ReactiveFormsModule, CommonModule,  RouterModule],
  templateUrl: './adopcion.component.html',
  styleUrl: './adopcion.component.scss'
})
export class AdopcionComponent implements OnInit, OnDestroy, AfterViewInit {


  // Canvas para la animación de confirmación
  @ViewChild('riveCanvas') riveCanvas!: ElementRef<HTMLCanvasElement>;
  // Canvas para la animación del loader
  @ViewChild('riveCanvasLoader') riveCanvasLoader!: ElementRef<HTMLCanvasElement>;

  animalElegido?: AnimalCompleto;
  listaAnimales: AnimalCompleto[] = [];
  currentStep = 1;
  errorTrim: string[] = [];
  fechaHoy = new Date().toISOString().split('T')[0];
  procesoIniciado: boolean = false;
  procesoTerminado: boolean = false;

  empezarMovil: boolean = false;
  
  solicitud: Solicitud = {
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    direccion: '',
    codigoPostal: '',
    localidad: '',
    provincia: '',
    vivienda: '',
    propietario: '',
    habitantes: 0,
    dependiente: false,
    alergias: false,
    lifeStyle: '',
    vacaciones: false,
    vacacionesTexto: '',
    horasSolo: 0,
    destinatario: '',
    animalesAntes: false,
    animalesAhora: false,
    experiencia: '',
    motivo: '',
    comentarios: '',
    idAnimal: 0,
    nombreAnimal: '',
    fotoAnimal: ''
  };

  private riveConfirmInstance: Rive | undefined;
  private riveLoaderInstance: Rive | undefined;

  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.animalService.getAllAnimals().subscribe({
      next: (data) => {
        this.listaAnimales = data;
        this.route.paramMap
          .pipe(takeUntil(this.destroy$))
          .subscribe(params => {
            const idAnimal = Number(params.get('idAnimal'));
            const nombreAnimal = params.get('nombreAnimal');
            if (idAnimal) {
              this.elegirAnimal(idAnimal, nombreAnimal ?? '');
            } else{
              this.router.navigate(['/nuestros-animales']);
            }
          });
      },
      error: (error) => {
        console.error("Error al cargar los animales", error);
      },
      complete: () => {
        console.log("Animales cargados");
      }
    });
  }

  // Como el DOM cambia cuando se activan/desactivan los *ngIf, utilizamos setTimeout() en cada método
  ngAfterViewInit(): void {
    // Se ejecuta solo cuando la vista se ha renderizado inicialmente.
    if (this.procesoTerminado) {
      this.initRiveConfirmAnimation();
    }
  }

  // Inicializa la animación del loader
  initRiveLoaderAnimation(): void {
    if (this.riveCanvasLoader?.nativeElement) {
      this.riveLoaderInstance = new Rive({
        canvas: this.riveCanvasLoader.nativeElement,
        src: 'imgs/icons/loader.riv',  // Ajusta la ruta al archivo .riv de loader
        autoplay: true,
        onLoad: () => {
          console.log('Animación Loader Rive cargada');
        }
      });
    }
  }

  // Inicializa la animación de confirmación
  initRiveConfirmAnimation(): void {
    if (this.riveCanvas?.nativeElement) {
      this.riveConfirmInstance = new Rive({
        canvas: this.riveCanvas.nativeElement,
        src: 'imgs/icons/confirmacion.riv',  // Ajusta la ruta al archivo .riv de confirmación
        autoplay: true,
        onLoad: () => {
          console.log('Animación Confirmación Rive cargada');
        }
      });
    }
  }

  // Simula la finalización del proceso: oculta el loader y muestra la confirmación
  finalizarProceso(): void {
    this.procesoTerminado = true;
    // Esperamos a que Angular renderice el canvas de confirmación antes de inicializar la animación
    setTimeout(() => {
      this.initRiveConfirmAnimation();
    }, 0);
  }

  empezarProcesoMovil(){
    this.empezarMovil = true;
  }

  elegirAnimalPorId(idElegido: number){
    this.elegirAnimal(idElegido, '');

  }

  elegirAnimal(idElegido: number, nombreAnimal : string) {

    this.animalElegido = this.listaAnimales.find((animal) => {
      return animal.id === idElegido;  
    }) as AnimalCompleto;
    
    if (this.animalElegido) {
      if (nombreAnimal?.length >0 && this.animalElegido.nombre !== nombreAnimal) {
        console.warn(`La ID y el nombre del animal no coinciden: esperado '${this.animalElegido.nombre}', recibido '${nombreAnimal}'`);
        this.animalElegido = undefined; 
         this.router.navigate(['/nuestros-animales']);
         return;
      }

      if(!this.animalElegido.necesitaFamilia || this.animalElegido.fechaAdopcion){
         this.router.navigate([`/animales/${this.animalElegido.nombre}/${this.animalElegido.id}`]);
      }

      this.solicitud.idAnimal = this.animalElegido.id;
      this.solicitud.nombreAnimal = this.animalElegido.nombre;
      this.solicitud.fotoAnimal = this.animalElegido.fotos[0].src;



  
      console.log("El animal seleccionado es: ", this.animalElegido?.id);
    } else {
      console.warn(`No se encontró un animal con la ID ${idElegido}`);
    }
  }

  adopcionForm: FormGroup;

  constructor(private readonly route: ActivatedRoute, private readonly animalService: AnimalService, private readonly adopcionService: AdopcionService, private readonly fb: FormBuilder, private readonly router: Router) {
    this.adopcionForm = this.fb.group({
      datosPersonales: this.fb.group({
        nombre: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(20)]],
        apellidos: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(50)]],
        email: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.email, Validators.maxLength(100)]],
        direccion: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(100)]],
        telefono: ['', [Validators.required, Validators.pattern('[0-9]{9}'), Validators.minLength(9), Validators.maxLength(9)]],
        localidad: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(50)]],
        codigoPostal: ['', [Validators.required, Validators.pattern('[0-9]{5}'), Validators.minLength(5), Validators.maxLength(5)]],
        provincia: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(50)]]
      }),

      vivienda: this.fb.group({
        tipoVivienda: ['', Validators.required],
        propietarioVivienda: ['', Validators.required],
        personasHogar: [1, [Validators.required, Validators.min(1)]],
        destinatario: ['', Validators.required],
        menoresDependientes: ['', Validators.required],
        alergias: ['', Validators.required]
      }),

      estiloVida: this.fb.group({
        estiloVida: ['', Validators.required],
        vacaciones: ['', Validators.required],
        vacacionesExplicacion: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/)]],
        horasSolo: [0, [Validators.required, Validators.min(0), Validators.max(24)]]
      }),

      experiencia: this.fb.group({
        experienciaPrevia: ['', Validators.required],
        animalesActuales: ['', Validators.required],
        experienciaDetallada: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/)]],
        motivacion: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/)]],
        comentarios: ['', [Validators.pattern(/^(?!\s*$).+/)]]
      }),
      terminos: [false, Validators.requiredTrue]
    });
  }

  get datosPersonalesFormGroup() {
    return this.adopcionForm.get('datosPersonales') as FormGroup;
  }

  get viviendaFormGroup() {
    return this.adopcionForm.get('vivienda') as FormGroup;
  }

  get estiloVidaFormGroup() {
    return this.adopcionForm.get('estiloVida') as FormGroup;
  }

  get experienciaFormGroup() {
    return this.adopcionForm.get('experiencia') as FormGroup;
  }


  goToStep(step: number) {
    this.currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToPrevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      this.empezarMovil = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToNextStep() {
    if (this.isStepValid(this.currentStep)) {
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  isStepValid(step: number): boolean {
    let formGroup = null;

    switch (step) {
      case 1:
        formGroup = this.adopcionForm.get('datosPersonales') as FormGroup;
        break;
      case 2:
        formGroup = this.adopcionForm.get('vivienda') as FormGroup;
        break;
      case 3:
        formGroup = this.adopcionForm.get('estiloVida') as FormGroup;
        break;
      case 4:
        formGroup = this.adopcionForm.get('experiencia') as FormGroup;
        break;
      default:
        return false;
    }

    if (formGroup && !formGroup.valid) {
      Object.values(formGroup.controls).forEach(control => {
        control.markAsTouched();
        control.updateValueAndValidity();
      });
      return false;
    }
    return true;

  }

  // Al enviar el formulario, se activa el loader, se envía la solicitud y, al completarse, se muestra la confirmación.
  onSubmit() {
    if (!this.isStepValid(this.currentStep) ||
        this.adopcionForm.invalid ||
        this.adopcionForm.get('terminos')?.invalid) {
      Object.values(this.adopcionForm.controls).forEach(control => {
        control.markAsTouched();
        control.updateValueAndValidity();
      });
      return;
    }
    
    // Activa el loader y fuerza su inicialización en el DOM
    this.procesoIniciado = true;
    // Usamos un setTimeout para asegurarnos de que Angular renderiza el canvas del loader
    setTimeout(() => {
      this.initRiveLoaderAnimation();
    }, 0);

    this.mapearFormulario();
    console.log("Este es el formulario de adopción:", this.adopcionForm.value);
    console.log("Esta es la solicitud que se está enviando:", this.solicitud);

    this.adopcionService.enviarSolicitud(this.solicitud).subscribe({
      next: (data) => {
        console.log("Solicitud enviada correctamente", data);
        // Ocultamos el loader
        this.procesoIniciado = false;
        // Activamos la confirmación
        this.finalizarProceso();
      },
      error: (error) => {
        console.error("Error al enviar la solicitud", error);
        // Aquí podrías manejar algún mensaje de error o revertir el estado del loader si fuera necesario
      },
      complete: () => {
        console.log("Solicitud enviada correctamente");
      }
    });
  }
  
  mapearFormulario() {
    const datosPersonales = this.adopcionForm.get('datosPersonales')?.value;
    const vivienda = this.adopcionForm.get('vivienda')?.value;
    const estiloVida = this.adopcionForm.get('estiloVida')?.value;
    const experiencia = this.adopcionForm.get('experiencia')?.value;

    this.solicitud = {
      nombre: datosPersonales.nombre,
      apellidos: datosPersonales.apellidos,
      email: datosPersonales.email,
      telefono: datosPersonales.telefono,
      direccion: datosPersonales.direccion,
      codigoPostal: datosPersonales.codigoPostal,
      localidad: datosPersonales.localidad,
      provincia: datosPersonales.provincia,

      vivienda: vivienda.tipoVivienda,
      propietario: vivienda.propietarioVivienda,
      habitantes: vivienda.personasHogar,
      destinatario: vivienda.destinatario,
      dependiente: vivienda.menoresDependientes === 'si',
      alergias: vivienda.alergias === 'si',

      lifeStyle: estiloVida.estiloVida,
      vacaciones: estiloVida.vacaciones === 'si',
      vacacionesTexto: estiloVida.vacacionesExplicacion,
      horasSolo: estiloVida.horasSolo,

      animalesAntes: experiencia.experienciaPrevia === 'si', 
      animalesAhora: experiencia.animalesActuales === 'si',
      experiencia: experiencia.experienciaDetallada,
      motivo: experiencia.motivacion,
      comentarios: experiencia.comentarios ?? '',

      idAnimal: this.solicitud.idAnimal,
      nombreAnimal: this.solicitud.nombreAnimal,
      fotoAnimal: this.solicitud.fotoAnimal,
    };
  }
  
    ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}



