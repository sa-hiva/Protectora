import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { StripeService } from '../../../services/stripe.service';
import { Stripe, StripeCardElement, StripeCardElementChangeEvent, StripeElements } from '@stripe/stripe-js';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent implements OnInit, OnChanges, OnDestroy {
  @Input() obtenerPaymentMethodId: boolean = false;
  @Input()  datosPadrinoForm!: FormGroup;
  @Output() paymentMethodIdObtenido = new EventEmitter<string>();
  @Output() errorPago = new EventEmitter<string>();
  
  stripe: Stripe | null = null;
  elements!: StripeElements;
  cardElement!: StripeCardElement;
  cardNumber: any;
  cardExpiry: any;
  cardCvc: any;
  tipoTarjeta: string = 'unknown';
  fontColor: string = '#4e4e4e';

  errorCardNumber: string = '';
  errorCardExpiry: string = '';
  errorCardCvc: string = '';

  cardNumberComplete: boolean = false;
  cardExpiryComplete: boolean = false;
  cardCvcComplete: boolean = false;

  mensajeErrorStripe: string = '';

  iconoTarjeta: { [key: string]: string } = {
    unknown: 'imgs/tarjeta.svg',
    visa: 'imgs/visa.png',
    mastercard: 'imgs/mastercard.svg',
    amex: 'imgs/amex.svg',
  };

  constructor(private readonly stripeService: StripeService) {}
 

  async ngOnInit() {
    await this.stripeService.init();
    this.stripe = this.stripeService.getStripe();

    if (!this.stripe) {
      this.errorPago.emit('Stripe no se ha inicializado correctamente.');
      return;
    }

    const style = {
      base: {
        fontWeight: '500',
        fontSize: '14px',
        color: this.fontColor
      }
    };

    this.elements = this.stripe.elements({
      appearance: {},
      disableLink: true // no permitido por TS, pero forzado
    } as any);

    this.cardNumber = this.elements.create('cardNumber', { style });
    this.cardNumber.mount('#card-element');
    this.registrarListeners(this.cardNumber, 'number');

    this.cardExpiry = this.elements.create('cardExpiry', { style });
    this.cardExpiry.mount('#exp-element');
    this.registrarListeners(this.cardExpiry, 'expiry');

    this.cardCvc = this.elements.create('cardCvc', { style });
    this.cardCvc.mount('#cvc-element');
    this.registrarListeners(this.cardCvc, 'cvc');

  }

  private registrarListeners(element: StripeCardElement, tipo: 'number' | 'expiry' | 'cvc') {
    element.on('change', (event: StripeCardElementChangeEvent) => {
      const updateField = {
        number: () => {
          this.errorCardNumber = event.error?.message || '';
          this.cardNumberComplete = event.complete;
          this.onCardChange(event);
        },
        expiry: () => {
          this.errorCardExpiry = event.error?.message || '';
          this.cardExpiryComplete = event.complete;
        },
        cvc: () => {
          this.errorCardCvc = event.error?.message || '';
          this.cardCvcComplete = event.complete;
        }
      };
      updateField[tipo]();
    });

    element.on('blur', () => this.actualizarErroresStripe());
  }

  private onCardChange(event: StripeCardElementChangeEvent) {
    if (!event.brand) {
      this.tipoTarjeta = 'unknown';
      return;
    }

    this.tipoTarjeta = event.brand;

    let newColor = 'black';
    let placeholderColor = '#7c7c7c';

    if (this.tipoTarjeta === 'visa') {
      newColor = '#4e4e4e';
    } else if (['mastercard', 'amex'].includes(this.tipoTarjeta)) {
      newColor = 'white';
      placeholderColor = 'lightgray';
    }

    const updatedStyle = {
      base: {
        fontSize: '14px',
        color: newColor,
        '::placeholder': {
          color: placeholderColor
        }
      }
    };

    this.cardNumber.update({ style: updatedStyle });
    this.cardExpiry.update({ style: updatedStyle });
    this.cardCvc.update({ style: updatedStyle });
  }

ngOnChanges(changes: SimpleChanges): void {
  if (changes['obtenerPaymentMethodId']?.currentValue === true) {
    this.generarPaymentMethodId();
  }
}


  private actualizarErroresStripe() {
    const faltantes: string[] = [];

    if (this.errorCardNumber || !this.cardNumberComplete) {
      faltantes.push('el número de tarjeta');
    }
    if (this.errorCardExpiry || !this.cardExpiryComplete) {
      faltantes.push('la fecha de caducidad');
    }
    if (this.errorCardCvc || !this.cardCvcComplete) {
      faltantes.push('el CVC');
    }

    if (faltantes.length === 0) {
      this.mensajeErrorStripe = '';
    } else if (faltantes.length === 1) {
      this.mensajeErrorStripe = `Falta ${faltantes[0]}.`;
    } else {
      const ultima = faltantes.pop();
      this.mensajeErrorStripe = `Faltan ${faltantes.join(', ')} y ${ultima}.`;
    }
  }

  async generarPaymentMethodId() {
    console.log("DOS");
    if (!this.stripe || !this.elements) {
      this.errorPago.emit('Stripe no se ha inicializado correctamente.');
      return;
    }

    if (!this.cardNumberComplete || !this.cardExpiryComplete || !this.cardCvcComplete) {
      this.actualizarErroresStripe();
      this.errorPago.emit('Debes completar todos los campos de la tarjeta correctamente.');
      return;
    }

    const nombre = this.datosPadrinoForm.get('nombre')?.value;
    const apellidos = this.datosPadrinoForm.get('apellidos')?.value;
    const email = this.datosPadrinoForm.get('email')?.value;

    const { paymentMethod, error } = await this.stripe.createPaymentMethod({
      type: 'card',
      card: this.cardNumber,
      billing_details: {
        name: `${nombre} ${apellidos}`,
        email: email
      }
    });

    if (error) {
      console.error('Error creando paymentMethod:', error.message);
      this.errorPago.emit('Error creando el método de pago. Por favor, revisa los datos de la tarjeta.');
      return;
    }

    this.paymentMethodIdObtenido.emit(paymentMethod.id);
  }

  ngOnDestroy() {
    this.cardNumber?.unmount();
    this.cardExpiry?.unmount();
    this.cardCvc?.unmount();
  }
}