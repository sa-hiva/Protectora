import { Component, OnDestroy, OnInit } from '@angular/core';
import { InfoLateralComponent } from '../../core/components/info-lateral/info-lateral.component';
import { AnimalCompleto } from '../../core/models/animal-completo.model';
import { CommonModule } from '@angular/common';
import { AnimalService } from '../../core/services/animal.service';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApadrinadoAntesComponent } from './apadrinado-antes/apadrinado-antes.component';
import { FormDatosPadrinoComponent } from "./form-datos-padrino/form-datos-padrino.component";
import { Padrino } from '../../core/models/padrino.model';
import { FormDatosPagoComponent } from "./form-datos-pago/form-datos-pago.component";
import { ApadrinamientoService } from '../../core/services/apadrinamiento.service';
import { Apadrinamiento } from '../../core/models/apadrinamiento.model';
import { forkJoin, of, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-apadrinamiento',
  standalone: true,
  imports: [InfoLateralComponent, CommonModule, RouterModule, ApadrinadoAntesComponent, FormsModule, RouterModule, FormDatosPadrinoComponent, FormDatosPagoComponent],
  templateUrl: './apadrinamiento.component.html',
  styleUrl: './apadrinamiento.component.scss'
})
export class ApadrinamientoComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();


  fechaHoy = new Date().toISOString().split('T')[0];
  modificando: boolean = false;
  primerEmail: string = '';
  padrino?: Padrino;
  animalElegido?: AnimalCompleto;
  listaAnimales: AnimalCompleto[] = [];
  emailPadrinoExistente?: string;
  codigoAccesoValidado: boolean = false;
  apadrinamientos: Apadrinamiento[] = [];
  errorApadrinamientoDoble: boolean = false;
  apadrinamientoDoble?: Apadrinamiento;
  currentStep: number = 0;

  apadrinamientoForm!: FormGroup;
  procesoIniciado: boolean = false;
  procesoTerminado: boolean = false;

  empezarMovil: boolean = false;
  procesoInicializado: boolean = false;


  constructor(private readonly route: ActivatedRoute, private readonly animalService: AnimalService, private readonly apadrinamientoService: ApadrinamientoService, private readonly fb: FormBuilder) { }

  ngOnInit(): void {
    // Inicializamos el formulario antes de cualquier suscripción.
    this.apadrinamientoForm = this.fb.group({
      datosPadrino: this.fb.group({
        nombre: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(20)]],
        apellidos: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(50)]],
        email: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.email, Validators.maxLength(100)]],
        alias: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(20)]],
        avatar: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(100)]],
      }),
      datosPago: this.fb.group({
        importe: [6, [Validators.required, Validators.min(0), Validators.max(100)]],
        terminos: [false, Validators.requiredTrue]
      }),
    });

    this.modificando = this.route.snapshot.url.some(segment => segment.path === 'modificar');

    const token = localStorage.getItem('token');
    const padrino$ = token ? this.apadrinamientoService.obtenerPadrinoPorJWT() : of(null);
    const listaAnimales$ = this.animalService.getAllAnimals();


    forkJoin({ padrino: padrino$, listaAnimales: listaAnimales$ })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ padrino, listaAnimales }) => {
          if (padrino) {
            this.padrino = padrino;
            this.preRellenarFormulario(padrino);
          }
          this.listaAnimales = listaAnimales.filter(animal => !animal.fechaAdopcion);

          this.route.paramMap
            .pipe(takeUntil(this.destroy$))
            .subscribe(params => {
              const idAnimal = Number(params.get('idAnimal'));
              const nombreAnimal = params.get('nombreAnimal');

              if (idAnimal) {
                this.elegirAnimal(idAnimal, nombreAnimal ?? '');
              }
            });
        },
        error: (error) => {
          console.log("Error al cargar los datos:", error);
        },
        complete: () => {
          console.log("Carga de padrino y animales completada con forkJoin.");
        }
      });

    this.apadrinamientoForm = this.fb.group({
      datosPadrino: this.fb.group({
        nombre: [this.padrino?.nombre, [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(20)]],
        apellidos: [this.padrino?.apellidos, [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(50)]],
        email: [this.padrino?.email, [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.email, Validators.maxLength(100)]],
        alias: [this.padrino?.alias, [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(20)]],
        avatar: [this.padrino?.avatar, [Validators.required, Validators.pattern(/^(?!\s*$).+/), Validators.maxLength(100)]],
      }),
      datosPago: this.fb.group({
        importe: [6, [Validators.required, Validators.min(0), Validators.max(100)]],
        terminos: [false, Validators.requiredTrue]
      }),
    });



    const emailEnviadoBool = localStorage.getItem('emailEnviadoBool');
    this.currentStep = localStorage.getItem('currentStep') ? Number(localStorage.getItem('currentStep')) : 0;

    if (emailEnviadoBool || this.currentStep > 0) {
      console.log('Ya se ha enviado el código de acceso');
      this.empezarProcesoMovil();
      this.leerDeLocalStorage();
    }


    const clientSecret = localStorage.getItem('stripeClientSecret');
    const suscripcionId = localStorage.getItem('suscripcionId');
    const sessionTimestamp = localStorage.getItem('sessionTimestamp');

    if (sessionTimestamp && (Date.now() - parseInt(sessionTimestamp)) > 300000) {
      this.limpiarDatosPagoDeLocalStorage();
      this.limpiarDatosFormDeLocalStorage();
    } else if (clientSecret && suscripcionId) {
      this.empezarProcesoMovil();
      this.currentStep = 4;
      localStorage.setItem('currentStep', '4');
    }

    this.procesoInicializado = true;
  }

  obtenerApadrinamientos(padrinoId: number) {
    this.apadrinamientoService.obtenerApadrinamientos(padrinoId).subscribe({
      next: (apadrinamientos) => {
        this.apadrinamientos = apadrinamientos;
        this.validarApadrinamientoDoble();
      },
      error: (error) => {
        console.log("Ha habido un error descargando los apadrinamientos", error)
      },
      complete: () => {
        console.log("Ya terminaste de descargar los apadrinamientos en admin/apadrinamiento")
      }
    });
  }

  empezarProcesoMovil() {
    this.empezarMovil = true;
    this.currentStep = 1;
  }

  volverAtrasMovil() {
    this.empezarMovil = false;
  }

  elegirAnimalPorId(idElegido: number) {
    this.elegirAnimal(idElegido, '');

  }

  elegirAnimal(idElegido: number, nombreAnimal: string) {

    this.errorApadrinamientoDoble = false;
    this.apadrinamientoDoble = undefined;
    this.datosPagoFormGroup.controls['importe'].patchValue(6);

    if (this.padrino) {
      this.padrino.apadrinamientos
        ?.filter(apadrinamiento => apadrinamiento.estatus.toLocaleLowerCase() !== 'finalizado')
        .forEach(apadrinamiento => {
          if (apadrinamiento.animalId === idElegido) {
            console.log('⚠️ Ya estás apadrinando a este animal');
          }
        });
    }

    this.animalElegido = this.listaAnimales.find((animal) => {
      return animal.id === idElegido;
    }) as AnimalCompleto;

    if (this.animalElegido) {

      if (nombreAnimal?.length > 0 && this.animalElegido.nombre !== nombreAnimal) {
        console.warn(`La ID y el nombre del animal no coinciden: esperado '${this.animalElegido.nombre}', recibido '${nombreAnimal}'`);
        this.animalElegido = undefined;
      }

      console.log("El animal seleccionado es: ", this.animalElegido?.id);

      this.validarApadrinamientoDoble();

      if (localStorage.getItem('token')) {
        this.currentStep = 3; // Avanzar al paso 3 si hay token
        localStorage.setItem('currentStep', '3');
      } else {
        if (!localStorage.getItem('currentStep')) {
          this.currentStep = 1; // Volver al paso 1 si no hay token
        }
      }
    } else {
      console.warn(`No se encontró un animal con la ID ${idElegido}`);
    }
  }

  validarApadrinamientoDoble() {
    if (this.animalElegido && this.apadrinamientos.length > 0) {
      this.apadrinamientos.forEach(apadrinamiento => {
        if (apadrinamiento.animalId == this.animalElegido?.id && apadrinamiento.estatus !== 'finalizado') {
          this.errorApadrinamientoDoble = true;
          this.apadrinamientoDoble = apadrinamiento;
          this.datosPagoFormGroup.controls['importe'].patchValue(apadrinamiento.importe);
          localStorage.setItem('sessionTimestamp', Date.now().toString());
          localStorage.setItem('importe', apadrinamiento.importe.toString());
        }
      });
    }
  }

  get datosPadrinoFormGroup() {
    return this.apadrinamientoForm.get('datosPadrino') as FormGroup;
  }

  get datosPagoFormGroup() {
    return this.apadrinamientoForm.get('datosPago') as FormGroup;
  }

  preRellenarFormulario(padrino: Padrino) {
    this.codigoAccesoValidado = true;
    if (padrino) {
      this.padrino = padrino;
      this.apadrinamientoForm.patchValue({
        datosPadrino: {
          nombre: padrino.nombre,
          apellidos: padrino.apellidos,
          email: padrino.email,
          alias: padrino.alias,
          avatar: padrino.avatar
        }
      });
      this.dejarEnLocalStorage();
    }
    this.leerDeLocalStorage();
    this.funcionOcultarModal();
  }

  dejarEnLocalStorage() {
    localStorage.setItem('email', this.datosPadrinoFormGroup.value.email);
    localStorage.setItem('alias', this.datosPadrinoFormGroup.value.alias);
    localStorage.setItem('avatar', this.datosPadrinoFormGroup.value.avatar);
    localStorage.setItem('nombre', this.datosPadrinoFormGroup.value.nombre);
    localStorage.setItem('apellidos', this.datosPadrinoFormGroup.value.apellidos);
    localStorage.setItem('sessionTimestamp', Date.now().toString());
  }

  leerDeLocalStorage() {
    this.apadrinamientoForm.patchValue({
      datosPadrino: {
        email: localStorage.getItem('email') ? localStorage.getItem('email') : '',
        alias: localStorage.getItem('alias') ? localStorage.getItem('alias') : '',
        avatar: localStorage.getItem('avatar') ? localStorage.getItem('avatar') : '',
        nombre: localStorage.getItem('nombre') ? localStorage.getItem('nombre') : '',
        apellidos: localStorage.getItem('apellidos') ? localStorage.getItem('apellidos') : '',
      },
      datosPago: {
        importe: localStorage.getItem('importe') ? localStorage.getItem('importe') : 6,
      }
    });
    this.currentStep = localStorage.getItem('currentStep') ? parseInt(localStorage.getItem('currentStep')!) : 1;
  }

  funcionOcultarModal() {
    this.currentStep = 2; // Avanzar al paso 2
    localStorage.setItem('currentStep', '2');
    if (this.padrino) {
      this.currentStep = 3; // Avanzar al paso 3
      localStorage.setItem('currentStep', '3');
      this.obtenerApadrinamientos(this.padrino.id);
    }
  }

  pasarAlResumen() {
    this.codigoAccesoValidado = true;
    this.currentStep = 3; // Avanzar al paso 3
  }

  alertarPadrinoExistente(email: string) {
    this.primerEmail = '';
    this.currentStep = 1; // Volver al paso 1
    this.emailPadrinoExistente = email;
  }

  validarPrimerRegistro() {
    this.primerEmail = '';

    if (!this.codigoAccesoValidado) {
      if (this.padrino) {
        this.currentStep = 3; // Avanzar al paso 3
        localStorage.setItem('currentStep', '3');
      } else {
        this.currentStep = 1; // Volver al paso 1
        localStorage.setItem('currentStep', '1');
        this.primerEmail = this.datosPadrinoFormGroup.value.email;
      }
    } else {
      this.currentStep = 3; // Avanzar al paso 3
    }
  }

  limpiarDatosPagoDeLocalStorage() {
    localStorage.removeItem('stripeClientSecret');
    localStorage.removeItem('suscripcionId');
    localStorage.removeItem('sessionTimestamp');

  }

  limpiarDatosFormDeLocalStorage() {
    localStorage.removeItem('emailEnviadoBool');
    localStorage.removeItem('emailEnviadoSt')
    localStorage.removeItem('modificando');
    localStorage.removeItem('nombre');
    localStorage.removeItem('apellidos');
    localStorage.removeItem('email');
    localStorage.removeItem('alias');
    localStorage.removeItem('avatar');
    localStorage.removeItem('importe');
    localStorage.removeItem('currentStep');
    localStorage.removeItem('currentStep');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}