import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-donacion-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './donacion-card.component.html',
  styleUrl: './donacion-card.component.scss'
})
export class DonacionCardComponent {
  @Input() logo = '';
  @Input() content = '';
  @Input() url = '';
  mensajeCopiado: boolean = false;
  textoCopiado: string = '';

openUrl() : void {
  if(this.url === "ES07 2100 2283 8102 0010 0001" || this.url === "637970018") {
    // Si la URL es un número de cuenta o Bizum, no abrir en una nueva pestaña
    this.copiarTexto(this.url);
  } else if(this.url) {
    window.open(this.url, "_blank");
  } else{
    console.warn("No hay URL a la que redirigir")
  }

}

copiarTexto(texto: string | undefined): void {
  if (!texto) {
    console.error('El valor proporcionado es undefined');
    return;
  }

  if (!navigator.clipboard) {
    alert('Tu navegador no soporta la función de copiar automáticamente. Por favor, cópialo manualmente.');
    return;
  }

  navigator.clipboard.writeText(texto)
  .then(() => {
    let mensaje = 'Texto copiado';
    
    if (texto === "ES07 2100 2283 8102 0010 0001") {
      mensaje = 'Se ha copiado el número de cuenta';
    } else if (texto === "637970018") {
      mensaje = 'Se ha copiado el número de Bizum';
    }
    
    this.textoCopiado = mensaje;
    this.mensajeCopiado = true;
    setTimeout(() => {
      this.textoCopiado = '';
      this.mensajeCopiado = false;
    }, 2000);
  })
  .catch(err => {
    console.error('Error al copiar el contenido:', err);
  });
}

}