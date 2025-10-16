import { CommonModule } from '@angular/common';
import { AfterViewChecked, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Stripe } from '@stripe/stripe-js';
import { ApadrinamientoRequest } from '../../../core/models/apadrinamiento-request.model';
import { ApadrinamientoService } from '../../../core/services/apadrinamiento.service';
import { AnimalCompleto } from '../../../core/models/animal-completo.model';
import { Apadrinamiento } from '../../../core/models/apadrinamiento.model';
import { environment } from '../../../../environments/environment';
import { switchMap, tap } from 'rxjs';
import { Rive } from '@rive-app/canvas';
import { SliderComponent } from "../slider/slider.component";
import { CardComponent } from "../../../core/components/stripe/card/card.component";
import { StripeService } from '../../../core/services/stripe.service';

@Component({
  selector: 'app-form-datos-pago',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, SliderComponent, CardComponent],
  templateUrl: './form-datos-pago.component.html',
  styleUrl: './form-datos-pago.component.scss'
})
export class FormDatosPagoComponent implements OnInit, AfterViewChecked {

  ///////////////////
  //VARIABLES DE RIVE
  ///////////////////

  // Canvas para loader
  @ViewChild('riveLoaderCanvas', { static: false })
  loaderCanvas!: ElementRef<HTMLCanvasElement>;

  // Canvas para confirmación
  @ViewChild('riveConfirmationCanvas', { static: false })
  confirmationCanvas!: ElementRef<HTMLCanvasElement>;

  // Nuevo ViewChild para el canvas de error
  @ViewChild('riveErrorCanvas', { static: false })
  errorCanvas!: ElementRef<HTMLCanvasElement>;

  // Bandera por cada canvas para evitar múltiples inicializaciones
  private riveLoaderInitialized = false;
  private riveConfirmationInitialized = false;
  private riveErrorInitialized = false;

  ///////////////////
  //VARIABLES DEL COMPONENTE
  ///////////////////

  desactivado: boolean = false;
  urlServidorImgs = environment.apiUrl;

  @Input() apadrinamientoForm !: FormGroup;
  datosPadrinoForm!: FormGroup;
  datosPagoForm!: FormGroup;

  
  @Input() animalElegido!: AnimalCompleto;
  @Input() apadrinamientoDoble?: Apadrinamiento;
  @Input() modificando: boolean = false;
  @Output() mostrarEditorPadrino = new EventEmitter<void>();
  @Output() mostrarSelectorAnimal = new EventEmitter<void>();
  @ViewChild('importeInput') importeInput!: ElementRef<HTMLInputElement>;

  errorPago: boolean = false;
  errorPagoMensaje: string = '';
  mensajeErrorStripe: string = '';
  apadrinamientoRequest: ApadrinamientoRequest = {
    animalId: 0,
    nombre: '',
    apellidos: '',
    email: '',
    alias: '',
    avatar: '',
    importe: 0,
    paymentMethodId: ''
  }

  obtenerPaymentMethodId: boolean = false;

  procesoIniciado: boolean = false;
  procesoTerminado: boolean = false;
  errorProcesamientoPago: boolean = false;
  textoErrorPago: string = '';


  //VARIABLES DE STRIPE
  stripe: Stripe | null = null;


  constructor(private readonly router: Router, private readonly apadrinamientoService: ApadrinamientoService, private readonly stripeService: StripeService) { };


  async ngOnInit() {
    this.datosPadrinoForm = this.apadrinamientoForm.get('datosPadrino') as FormGroup;
    this.datosPagoForm = this.apadrinamientoForm.get('datosPago') as FormGroup;

    this.datosPagoForm.get('importe')?.patchValue(localStorage.getItem('importe') ? localStorage.getItem('importe') : 6);

    // 🔹 Cargar Stripe con la clave pública
    await this.stripeService.init();
    this.stripe = this.stripeService.getStripe();

    // 🔒 Limitar el valor del importe entre 3 y 100
    this.datosPagoForm.get('importe')?.valueChanges.subscribe(value => {
      // Si el valor es un decimal, lo convertimos a entero (por ejemplo, redondeando hacia abajo)
      if (value % 1 !== 0) {
        const integerValue = Math.floor(value);
        this.datosPagoForm.get('importe')?.setValue(integerValue, { emitEvent: false });
        return; // Salimos para que las siguientes validaciones operen sobre el valor entero
      }
      // Validamos que el valor esté entre 1 y 100 (o el rango que necesites)
      if (value < 1) {
        this.datosPagoForm.get('importe')?.setValue(undefined, { emitEvent: false });
      } else if (value > 100) {
        this.datosPagoForm.get('importe')?.setValue(100, { emitEvent: false });
      }
    });


    this.obtenerClientSecretDeReinicio();
  }

  async obtenerClientSecretDeReinicio() {

    const clientSecret = localStorage.getItem('stripeClientSecret');
    const suscripcionId = localStorage.getItem('suscripcionId');
    const sessionTimestamp = localStorage.getItem('sessionTimestamp');
    const modificando = localStorage.getItem('modificando');

    console.log("CLIENT SECRET", clientSecret);
    console.log("SUSCRIPCION ID", suscripcionId);


    if (modificando == '1') {
      this.modificando = true;
    }

    if (sessionTimestamp && (Date.now() - parseInt(sessionTimestamp)) > 300000) {
      this.limpiarDatosPagoDeLocalStorage();
      this.limpiarDatosFormDeLocalStorage();
      return;
    }

    if (clientSecret && suscripcionId && this.stripe) {
      
      const currentStep = localStorage.getItem('currentStep') ? localStorage.getItem('currentStep') : '3';
      if(currentStep === '4') {
        this.procesoIniciado = true;
        this.cargarLoader();
      }
      
      const { paymentIntent, error } = await this.stripe.retrievePaymentIntent(clientSecret);
      console.log("PAYMENT INTENT", paymentIntent);

      if (error) {
        console.error('Error recuperando PaymentIntent:', error);
        this.limpiarDatosPagoDeLocalStorage();
        this.limpiarDatosFormDeLocalStorage();
        return;
      }

      const result = { error: error ?? null, paymentIntent };
      console.log("RESULT", result);
      this.handleStripeConfirmation(result, suscripcionId);
    }
  }

  ngAfterViewChecked(): void {
    // Inicializa la animación de loader si el proceso se inició y aún no se ha inicializado.
    if (this.procesoIniciado && !this.riveLoaderInitialized && this.loaderCanvas) {
    this.cargarLoader();
     }

    // Inicializa la animación de confirmación si el proceso terminó sin error y aún no se ha inicializado.
    if (this.procesoTerminado && !this.errorProcesamientoPago && !this.riveConfirmationInitialized && this.confirmationCanvas) {
      new Rive({
        src: 'imgs/icons/confirmacion.riv',
        canvas: this.confirmationCanvas.nativeElement,
        autoplay: true,
      });
      this.riveConfirmationInitialized = true;
    }

    // **Nueva condición para la animación de error:**  
    // Se muestra si el proceso terminó y se produjo un error en el pago.
    if (this.procesoTerminado && this.errorProcesamientoPago && !this.riveErrorInitialized && this.errorCanvas) {
      new Rive({
        src: 'imgs/icons/error.riv', // Asegúrate de que esta ruta apunte correctamente al archivo error.riv
        canvas: this.errorCanvas.nativeElement,
        autoplay: true,
      });
      this.riveErrorInitialized = true;
    }
  }


cargarLoader(){
  window.scrollTo({ top: 0, behavior: 'smooth' });
      new Rive({
        src: 'imgs/icons/loader.riv',
        canvas: this.loaderCanvas.nativeElement,
        autoplay: true,
      });
      this.riveLoaderInitialized = true;
}

  get importeControl(): FormControl {
    return this.datosPagoForm.get('importe') as FormControl;
  }


  volverAtras() {

    const token = localStorage.getItem('token');

    if (this.modificando && token) {
      // Navegar de vuelta al perfil del padrino
      this.router.navigate(['/padrinos']);
      return;
    }

    if (token) {
      this.mostrarSelectorAnimal.emit();
    } else {
      this.mostrarEditorPadrino.emit();
    }
  }

  get formularioValido(): boolean {
    return this.datosPagoForm.valid && this.datosPadrinoForm.valid;
  }


  generarPaymentMethodId() {
    console.log("UNO");
    if (this.datosPagoForm) {
      this.datosPagoForm.markAllAsTouched();
      this.datosPagoForm.updateValueAndValidity();
    }

    if (!this.formularioValido) {
      return;
    }
    this.obtenerPaymentMethodId = true;

  }


  async procesarPago(paymentMethodId: string) {
    console.log("TRES");
    localStorage.setItem('currentStep', '4');
    this.enviarSolicitudApadrinamiento(paymentMethodId);
  }

  async errorPaymentMethod(mensajeErrorStripe: string) {
    console.log("TRES SI HA IDO MAL");
    console.error('Error al crear el método de pago:', mensajeErrorStripe);
    this.limpiarDatosPagoDeLocalStorage();
        this.limpiarDatosFormDeLocalStorage();
    this.errorPago = true;
    this.errorPagoMensaje = mensajeErrorStripe;
  }


  enviarSolicitudApadrinamiento(paymentMethodId: string) {
    console.log("🔵 Enviando solicitud de apadrinamiento con PaymentMethodId:", paymentMethodId);
    if (!this.apadrinamientoForm.valid) {
      return;
    }

    this.procesoIniciado = true;

    localStorage.setItem('importe', this.datosPagoForm.value.importe);

    this.apadrinamientoRequest.animalId = this.animalElegido?.id;
    this.apadrinamientoRequest.nombre = this.datosPadrinoForm.value.nombre;
    this.apadrinamientoRequest.apellidos = this.datosPadrinoForm.value.apellidos;
    this.apadrinamientoRequest.email = this.datosPadrinoForm.value.email;
    this.apadrinamientoRequest.alias = this.datosPadrinoForm.value.alias;
    this.apadrinamientoRequest.avatar = this.datosPadrinoForm.value.avatar;
    this.apadrinamientoRequest.importe = this.datosPagoForm.value.importe;
    this.apadrinamientoRequest.paymentMethodId = paymentMethodId;

    if (this.apadrinamientoDoble) {
      this.apadrinamientoService.cancelarApadrinamiento(this.apadrinamientoDoble.padrino!.id, this.apadrinamientoDoble.suscripcionId).subscribe({
        next: (data) => {
          console.log("🟢 Apadrinamiento cancelado con ID:", this.apadrinamientoDoble?.id);
        }, error: (error) => {
          console.error("❌ Error al cancelar apadrinamiento", error);
        }
      })
    }

    console.log("🔵 Enviando solicitud de apadrinamiento:", this.apadrinamientoRequest);
    this.crearSuscripcion(this.apadrinamientoRequest);

  }

  crearSuscripcion(request: ApadrinamientoRequest) {
    this.apadrinamientoService.crearSuscripcion(request).subscribe({
      next: (data) => {
        console.log("🟢 Suscripción creada con ID:", data.suscripcionId);
        const suscripcionId = data.suscripcionId;
        const clientSecret = data.clientSecret;
        this.actualizarLocalStorageClientSecret(clientSecret, suscripcionId);
        this.confirmarPago(clientSecret, suscripcionId);
      },
      error: (error) => {
        const causa = error?.error?.causa;
        this.generarMensajeError(causa);
      }
    });
  }
  
  
  actualizarLocalStorageClientSecret(clientSecret: string, suscripcionId: string) {
    localStorage.setItem('suscripcionId', suscripcionId);
    localStorage.setItem('stripeClientSecret', clientSecret);
    localStorage.setItem('sessionTimestamp', Date.now().toString());
    localStorage.setItem('modificando', this.apadrinamientoDoble ? '1' : '0');
    localStorage.setItem('currentStep', '4');

  }



  private async confirmarPago(clientSecret: string, suscripcionId: string) {
    if (!this.stripe) {
      console.error("❌ Stripe no está disponible.");
      this.limpiarDatosPagoDeLocalStorage();
        this.limpiarDatosFormDeLocalStorage();
      return;
    }

    const result = await this.stripe.confirmCardPayment(clientSecret);
    this.handleStripeConfirmation(result, suscripcionId);
  }

  private handleStripeConfirmation(result: any, suscripcionId: string) {
    this.limpiarDatosPagoDeLocalStorage();
    this.limpiarDatosFormDeLocalStorage();

    if (result.error) {
      const causa = result.error?.code;
      if (causa) {
        this.generarMensajeError(causa);
      }

    } else {
      const paymentIntent = result.paymentIntent;

      switch (paymentIntent.status) {
        case "requires_action":
          // No siempre es necesario mostrar alerta
          break;

        case "succeeded":
          console.log("🟢 Pago exitoso:");
          this.limpiarDatosFormDeLocalStorage();
          this.apadrinamientoService.confirmarPagoExitoso(suscripcionId).pipe(
            tap(data => {
              if (data?.token?.trim()) {
                localStorage.setItem('token', data.token);
              }
            }),
            switchMap(() => {
              return (this.apadrinamientoDoble || this.modificando)
                ? this.apadrinamientoService.enviarEmailApadrinamiento(suscripcionId, "modificar")
                : this.apadrinamientoService.enviarEmailApadrinamiento(suscripcionId, "crear");
            })
          ).subscribe({
            next: () => {
              this.procesoIniciado = false;
              this.procesoTerminado = true;
            },
            error: (error) => {
              console.error("❌ Error:", error);
              this.procesoIniciado = false;
              this.procesoTerminado = true;
              this.errorProcesamientoPago = true;
              this.textoErrorPago = "Hubo un error al enviar el email, aunque el apadrinamiento fue exitoso.";
            }
          });
          break;

        case "processing":
          console.log("⏳ El pago está siendo procesado. Espera un momento.");
          break;

        case "requires_payment_method":
          console.warn("⚠️ El pago falló. Se necesita un nuevo método de pago.");
          break;

        case "canceled":
          console.warn("⚠️ El intento de pago fue cancelado.");
          this.textoErrorPago = "El intento de pago fue cancelado.";
          this.errorProcesamientoPago = true;
          this.procesoIniciado = false;
          this.procesoTerminado = true;
          break;

        default:
          console.warn("⚠️ Estado inesperado del PaymentIntent:", paymentIntent.status);
          this.textoErrorPago = "Hubo un error inesperado durante el intento de pago. Por favor, vuelva a intentarlo más tarde";
          this.errorProcesamientoPago = true;
          this.procesoIniciado = false;
          this.procesoTerminado = true;
          break;
      }
    }
  }


  generarMensajeError(causa: string) {
    console.error("❌ Error al crear suscripción:", causa);
    this.errorProcesamientoPago = true;
    this.procesoIniciado = false;
    this.procesoTerminado = true;

    if (causa?.includes("card_declined")) {
      this.textoErrorPago = "La tarjeta ha sido rechazada. Comprueba los datos o intenta con otro método de pago. Si el problema persiste, contacta con tu banco.";
    } else if (causa.includes("authentication_required")) {
      this.textoErrorPago = "Tu banco no ha autorizado el pago. Prueba con otra tarjeta o contacta con tu entidad.";
    } else {
      this.textoErrorPago = "No se pudo procesar el pago. Intenta nuevamente o usa otra tarjeta.";
    }
  }

  limpiarDatosPagoDeLocalStorage() {
    localStorage.removeItem('stripeClientSecret');
    localStorage.removeItem('suscripcionId');
    localStorage.removeItem('sessionTimestamp');

  }

  limpiarDatosFormDeLocalStorage() {
    localStorage.removeItem('modificando');
    localStorage.removeItem('nombre');
    localStorage.removeItem('apellidos');
    localStorage.removeItem('email');
    localStorage.removeItem('alias');
    localStorage.removeItem('avatar');
    localStorage.removeItem('importe');
    localStorage.removeItem('emailEnviadoBool');
    localStorage.removeItem('emailEnviadoSt')
    localStorage.removeItem('currentStep');
  }
}


