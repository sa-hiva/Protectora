import { Injectable } from '@angular/core';
import { loadStripe, Stripe, StripeElements } from '@stripe/stripe-js';

@Injectable({
  providedIn: 'root'
})
export class StripeService {
   stripe: Stripe | null = null;
  elements!: StripeElements;

  async init() {
this.stripe = await loadStripe('pk_test_51QqvmyQDCWoONprG7Sx9ZoDuZ7mPsVtasgzszyvIaYecsISh6lI24JCt9JM92cSXzkEpVanb0zyvrjVith00NCzQ00BZYo3ArK');
  
  }

  getStripe() {
    return this.stripe;
  }


  async confirmCardPayment(clientSecret: string) {
    if(this.stripe) {
    return this.stripe.confirmCardPayment(clientSecret);
    } else {
      throw new Error('Stripe not initialized');
    }
  }
}
