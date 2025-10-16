import { Component, ViewChild } from '@angular/core';
import { ApadrinamientoService } from '../../core/services/apadrinamiento.service';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { ModeloError } from '../../core/models/modeloError.model';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  emailEnviado: boolean = false;
  emailNoEncontrado: boolean = false;
  errorCodigoAcceso: boolean = false;
  email: string = '';
  codigoArray: string[] = ['', '', '', '', '', ''];
  errorEmail?: ModeloError;
  estadoInicializado: boolean = false;

  @ViewChild('emailInput') emailInput!: NgModel;

  constructor(private readonly apadrinamientoService: ApadrinamientoService, private readonly router: Router) { }
  ngOnInit() {

    const token = localStorage.getItem('token');
    if (token) {
      this.router.navigate(['/padrinos']);
    }

    const emailEnviado = sessionStorage.getItem('emailEnviado');
    if (emailEnviado && emailEnviado.length > 0) {
      console.log('Ya se ha enviado el código de acceso');
      this.emailEnviado = true;
      this.email = emailEnviado;
      this.iniciarCuentaAtras();
    }

    this.estadoInicializado = true;
  }


  comprobarValidacion() {
    if (this.emailInput.invalid) {
      this.emailInput.control.markAsTouched();
      return;
    }

    this.apadrinamientoService.comprobarPadrinoExistente(this.email).subscribe({
      next: (data) => {
        if (!data.padrinoExistente) {
          this.emailNoEncontrado = true;
          return;
        } else {
          this.enviarCodigoAcceso();
        }
      }
    });

  }

  
  
  enviarCodigoAcceso() {
    sessionStorage.setItem('emailEnviado', this.email);
    
    this.apadrinamientoService.loginPadrino(this.email).subscribe({
      next: () => {
        console.log('Código de acceso enviado al correo:', this.email);
        this.emailEnviado = true;
        this.iniciarCuentaAtras();
      },
      error: (error) => {
        if (

          error.status === 404 &&
          error.error?.causa === 'No se ha encontrado un padrino con ese email'
        ) {
          this.emailNoEncontrado = true;
        } else {
          console.error('Otro error:', error);
        }
      }
    });
  }

  // SCRIPT PARA METER EL CODIGO NICELY
  moverAlSiguiente(index: number, event: any) {
    const valor = event.target.value;
    if (valor.match(/^\d$/)) { // Solo acepta un número
      this.codigoArray.splice(index, 1, valor); // Reemplaza el valor en el índice específico
      const siguienteInput = event.target.nextElementSibling;
      if (siguienteInput) siguienteInput.focus();
    }
  }

  teclaPresionada(index: number, event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && index > 0) {
      const anteriorInput = input.previousElementSibling as HTMLInputElement;
      if (!input.value && anteriorInput) anteriorInput.focus();
    }
  }

  manejarPegado(event: ClipboardEvent) {
    event.preventDefault(); // Evita el comportamiento por defecto
    const textoPegado = event.clipboardData?.getData('text') ?? ''; // Obtiene el texto copiado
    const regex = /^\d{6}$/;
    const resultado = regex.exec(textoPegado); // Usamos exec para ejecutar la expresión regular
    if (resultado) { // Si obtiene un resultado, significa que el texto es válido
      this.codigoArray = textoPegado.split(''); // Divide el código en los 6 inputs
    }
  }


  trackByFn(index: number, item: string) {
    return index; // Usa el índice para hacer el seguimiento único
  }

  //FIN SCRIPT PARA METER EL CODIGO NICELY


  confirmarCodigoAcceso() {
    const codigo = this.codigoArray.join('');
    this.apadrinamientoService.comprobarCodigoDeAcceso(codigo, this.email).subscribe({
      next: (data) => {
        console.log('Código de acceso confirmado:', data);
        sessionStorage.removeItem('emailEnviado');
        localStorage.setItem('token', data.token); // <- accedés a la propiedad
        this.router.navigate(['/padrinos']);

      },
      error: (error) => {
        console.error('Error al confirmar el código de acceso:', error);
        this.errorCodigoAcceso = true;
      },
      complete: () => {
        console.log('Proceso de confirmación de código de acceso completado.');
      }
    });
  }

  contador: number = 20;
  intervalId: any;

  iniciarCuentaAtras(segundos: number = 20) {
    clearInterval(this.intervalId); // <-- añade esto
    this.contador = segundos;

    this.intervalId = setInterval(() => {
      this.contador--;

      if (this.contador <= 0) {
        clearInterval(this.intervalId);
      }
    }, 1000);
  }


  reenviarCodigo() {
    if (this.contador === 0) {
      console.log('Código reenviado');
      this.enviarCodigoAcceso();
      this.iniciarCuentaAtras(); // Reinicia la cuenta atrás
    }
  }

  cancelarConfirmacion() {
    this.emailEnviado = false;
    sessionStorage.removeItem('emailEnviado');
  }
}
