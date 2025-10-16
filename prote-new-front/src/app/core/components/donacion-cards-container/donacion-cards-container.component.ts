import { Component } from '@angular/core';
import { DonacionCardComponent } from './donacion-card/donacion-card.component';
import { CommonModule } from '@angular/common';
import { DonacionCard } from '../../models/donacion-card.model';

@Component({
  selector: 'app-donacion-cards-container',
  standalone: true,
  imports: [DonacionCardComponent, CommonModule],
  templateUrl: './donacion-cards-container.component.html',
  styleUrl: './donacion-cards-container.component.scss'
})
export class DonacionCardsContainerComponent {

  donacionCards: DonacionCard[] = [
    {
      logo: 'imgs/donaciones-logos/logo-teaming.png',
      content: '¡Únete a nuestro Teaming! Con solo 1€ al mes puedes hacer una gran diferencia para nuestros animales. ¡Tu ayuda es clave para salvar vidas!',
      url: 'https://www.teaming.net/losolvidadosasociacionprotectora'
    },
    {
      logo: 'imgs/donaciones-logos/logo-paypal.png',
      content: '¡Haz una donación única a través de PayPal y marca la diferencia! Con tu aporte puntual, ayudas a nuestros animales a recibir el cuidado que necesitan.',
      url: 'https://www.paypal.com/paypalme/LosolvidadosA'
    },
    {
      logo:'imgs/donaciones-logos/logo-bizum.png',
      content: 'Si lo prefieres, también puedes hacer tu donación por Bizum al 637970018. No importa la manera, lo importante es contribuir ¡Cada gesto cuenta!',
      url:'637970018'
    },
    {
      logo: 'imgs/donaciones-logos/transferencia-bancaria.png',
      content: 'También nos puedes apoyar por transferencia bancaria a la cuenta:<br><strong>ES07 2100 2283 8102 0010 0001</strong>.<br>¡Gracias por tu apoyo!',
      url: 'ES07 2100 2283 8102 0010 0001'
    }
  ]

}
