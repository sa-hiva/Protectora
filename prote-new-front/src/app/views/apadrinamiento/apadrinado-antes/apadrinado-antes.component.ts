import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApadrinamientoService } from '../../../core/services/apadrinamiento.service';
import { Padrino } from '../../../core/models/padrino.model';
import { tap, switchMap, of } from 'rxjs';
@Component({
  selector: 'app-apadrinado-antes',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './apadrinado-antes.component.html',
  styleUrl: './apadrinado-antes.component.scss'
})
export class ApadrinadoAntesComponent implements OnInit {
  @Input() padrinoExistente?: string;
  @Input() primerEmail?: string = '';
  @Output() padrinoConfirmado = new EventEmitter<Padrino>();
  @Output() padrinoNuevo = new EventEmitter<void>();
  @Output() padrinoNuevoValidado = new EventEmitter<void>();

  yaApadrinado: boolean = false;
  emailEnviado: boolean = false;
  errorCodigoAcceso: boolean = false;
  errorNoEsPadrino:  boolean = false;
  email: string = '';
  codigoArray: string[] = ['', '', '', '', '', ''];


  constructor(private readonly apadrinamientoService: ApadrinamientoService) { }

  ngOnInit(): void {
    this.yaApadrinado = false;
    this.emailEnviado = false;
    this.errorCodigoAcceso = false;
    this.email = '';

    if (this.padrinoExistente) {
      this.yaApadrinado = true;
      this.email = this.padrinoExistente;
      console.log("EL EMAIL YA ESTÁ REGISTRADO")
    }

    if (this.primerEmail && this.primerEmail.length > 0) {
      this.email = this.primerEmail;
      this.enviarCodigoAcceso();
    }

    const emailLocalBool = localStorage.getItem('emailEnviadoBool');
    const emailLocalSt = localStorage.getItem('emailEnviadoSt');


    if (emailLocalBool == '1') {
      this.emailEnviado = true;
       this.iniciarCuentaAtras();
    }

    if (emailLocalSt) {
      this.email = emailLocalSt;
    }
  }


  mostrarFormulario() {
    localStorage.removeItem('emailEnviadoBool');
    localStorage.removeItem('emailEnviadoSt');
    this.yaApadrinado = false;
    this.padrinoNuevo.emit();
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
    const regex = /^\d{6}$/; // Asegura que sean exactamente 6 dígitos
    const resultado = regex.exec(textoPegado);
    
    if (resultado) {
      // Divide el código en los 6 inputs
      this.codigoArray = textoPegado.split('');
    }
  }
  

  trackByFn(index: number, item: string) {
    return index; // Usa el índice para hacer el seguimiento único
  }

  //FIN SCRIPT PARA METER EL CODIGO NICELY

comprobarValidacion() {
  if (this.yaApadrinado) {
   this.apadrinamientoService.comprobarPadrinoExistente(this.email).subscribe({
     next: (data) => {
       if(!data.padrinoExistente) {
         this.errorNoEsPadrino = true;
         console.log("hay que mostrar mensaje de error")
         return;
       } else{
        this.enviarCodigoAcceso();
       }
     }
   }); 
  } else{
    this.enviarCodigoAcceso();
  }
   
}




  enviarCodigoAcceso() {



    if (this.padrinoExistente) {
      this.email = this.padrinoExistente;
    } else if (this.primerEmail && this.primerEmail.length > 0) {
      this.email = this.primerEmail;
    }

    this.apadrinamientoService.enviarCodigoDeAcceso(this.email).subscribe({
      next: (data) => {

        console.log('Código de acceso enviado al correo:', this.email);
        localStorage.setItem('emailEnviadoBool', '1');
        localStorage.setItem('emailEnviadoSt', this.email);
        this.emailEnviado = true;
        this.iniciarCuentaAtras();
      },
      error: (error) => {
        console.error('Error al enviar el código de acceso:', error);
        this.yaApadrinado = true;
        //le hemos quitado un = por si peta
        this.padrinoExistente = this.email;
        this.emailEnviado = false;
      }
    });
  }

  confirmarCodigoAcceso() {
    const codigo = this.codigoArray.join('');

    this.apadrinamientoService.comprobarCodigoDeAcceso(codigo, this.email).pipe(
      tap((data) => {
        console.log('Código de acceso confirmado, llega este token:', data.token);
        localStorage.removeItem('emailEnviadoBool');
        localStorage.removeItem('emailEnviadoSt')
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
      }),
      switchMap((data) => {
        if (data.token) {
          return this.apadrinamientoService.obtenerPadrinoPorJWT();
        } else {
          // Devuelve un observable vacío si no hay token (para que el subscribe no falle)
          return of(null);
        }
      })
    ).subscribe({
      next: (padrino) => {
        if (padrino) {
          this.padrinoConfirmado.emit(padrino);
        } else {
          this.primerEmail = '';
          this.padrinoNuevoValidado.emit();
          console.log('Estamos ante un nuevo usuario');
        }
      },
      error: (error) => {
        console.error('Error al confirmar el código de acceso:', error);
        this.errorCodigoAcceso = true;
      },
      complete: () => {
        localStorage.setItem('currentStep', '3');
        console.log('Proceso de confirmación de código de acceso completado.');
        console.log('TOKEN DEL LOCAL STORAGE ', localStorage.getItem('token'));
      }
    });
  }



  contador: number = 20;
  intervalId: any;

  iniciarCuentaAtras(segundos: number = 20) {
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


}

