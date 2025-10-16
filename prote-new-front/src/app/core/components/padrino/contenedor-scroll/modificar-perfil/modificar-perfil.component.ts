import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Padrino } from '../../../../models/padrino.model';
import { AbstractControl, FormsModule, NgModel } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApadrinamientoService } from '../../../../services/apadrinamiento.service';
import { ModalAvataresComponent } from '../../modal-avatares/modal-avatares.component';
import { environment } from '../../../../../../environments/environment';
import { Router } from '@angular/router';

@Component({
  selector: 'app-modificar-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalAvataresComponent],
  templateUrl: './modificar-perfil.component.html',
  styleUrl: './modificar-perfil.component.scss'
})
export class ModificarPerfilComponent implements OnInit {
  @Input() padrino !: Padrino;
  @Output() padrinoModificado = new EventEmitter<Padrino>();

  nombreForm: string = '';
  apellidosForm: string = '';
  emailForm: string = '';
  aliasForm: string = '';
  avatarForm: string = '';

  errorEmail: string = '';
  errorAlias: string = '';

  mostrarModal = false;
  abrirModalConfirmacion = false;
  private timeoutId: any = null;
  mostrarModalEliminar: boolean = false;



  mostrarModalCodigo: boolean = false;
  emailEnviado: boolean = false;
  errorCodigoAcceso: boolean = false;
  codigoArray: string[] = ['', '', '', '', '', ''];

  @ViewChild('emailRef') emailRef!: NgModel;

  urlServidorImgs = environment.apiUrl;

  constructor(private readonly apadrinamientoService: ApadrinamientoService, private readonly router: Router) { }

  ngOnInit() {
    this.preRellenarFormulario();
  }

  preRellenarFormulario() {
    this.nombreForm = this.padrino.nombre;
    this.apellidosForm = this.padrino.apellidos;
    this.emailForm = this.padrino.email;
    this.aliasForm = this.padrino.alias;
    this.avatarForm = this.padrino.avatar;
  }

  abrirModalAvatares() {
    this.mostrarModal = !this.mostrarModal;
  }

  cerrarModalAvatares() {
    this.mostrarModal = false; // 👈 Cierra el modal
  }

  seleccionarAvatar(avatar: string) {
    this.avatarForm = avatar;
  }


  enviarFormulario(formModificarPerfil: any) {
    console.log("Hemos entrado en enviar el formulario");

    this.validarFormulario(formModificarPerfil);
    this.validarEmailYAlias();

    if (this.emailRef.touched && this.emailForm !== this.padrino.email) {
      this.enviarCodigoAcceso();
      this.mostrarModalCodigo = true;
    } else {
      this.enviarDatos();
    }

  }

  enviarCodigoAcceso() {

    this.apadrinamientoService.enviarCodigoDeAcceso(this.emailForm).subscribe({
      next: () => {
        this.emailEnviado = true;
        this.iniciarCuentaAtras();
      },
      error: (error) => {
        console.error('Error al enviar el código de acceso:', error);
        this.emailEnviado = false;
      }
    });
  }

  confirmarCodigoAcceso() {
    const codigo = this.codigoArray.join('');
    this.apadrinamientoService.comprobarCodigoDeAcceso(codigo, this.emailForm).subscribe({
      next: (padrino) => {
        console.log('Código de acceso confirmado:', padrino);
        this.cerrarModalCodigo();
        this.enviarDatos();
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

  enviarDatos() {
    const request = {
      nombre: this.nombreForm,
      apellidos: this.apellidosForm,
      email: this.emailForm,
      alias: this.aliasForm,
      avatar: this.avatarForm
    };

    this.apadrinamientoService.modificarPerfilPadrino(this.padrino.id, request).subscribe({
      next: (data) => {
        this.padrino = data.padrino;
        localStorage.setItem('token', data.token);
        this.mostrarModalConfirmacion();
        this.padrinoModificado.emit(this.padrino);
      },
      error: (error) => {
        console.log("Ha habido un error modificando el perfil", error)
      },
      complete: () => {
        console.log("Ya terminaste de modificar el perfil")
      }
    });
  }

  abrirModalEliminar() {
    this.mostrarModalEliminar = true;
  }

  mostrarModalConfirmacion(): void {
    // Si ya hay un timeout en curso, lo limpiamos
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    // Mostramos el modal
    this.abrirModalConfirmacion = true;

    // Ocultamos el modal después de 4 segundos
    this.timeoutId = setTimeout(() => {
      this.abrirModalConfirmacion = false;
      this.timeoutId = null;
    }, 4000);
  }

  validarFormulario(formModificarPerfil: any) {
    if (formModificarPerfil.invalid) {
      Object.values(formModificarPerfil.controls).forEach((control) => {
        (control as AbstractControl).markAsTouched();
      });
    }
  }

  validarEmailYAlias() {
    this.apadrinamientoService.validarEmailYAlias(this.emailForm, this.aliasForm).subscribe({
      next: (data) => {


        if (this.emailForm !== this.padrino.email) {
          this.errorEmail = data.email || '';
        }

        if (this.aliasForm !== this.padrino.alias) {
          this.errorAlias = data.alias || '';
        }

        if (this.errorEmail || this.errorAlias) {
          return;
        }
      },
      error: (error) => {
        console.log("Ha habido un error validando el email y el alias", error)
      },
      complete: () => {
        console.log("Ya terminaste de validar el email y el alias")
      }
    });
  }

  cerrarModalCodigo() {
    this.mostrarModalCodigo = false;
    this.codigoArray = ['', '', '', '', '', ''];
    this.emailEnviado = false;
    this.errorCodigoAcceso = false;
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
    const match = regex.exec(textoPegado);
    if (match) { // Asegura que son 6 dígitos
      this.codigoArray = textoPegado.split(''); // Divide el código en los 6 inputs
    }
  }

  trackByFn(index: number, item: string) {
    return index; // Usa el índice para hacer el seguimiento único
  }

  //FIN SCRIPT PARA METER EL CODIGO NICELY

confirmarEliminarPadrino() {
  this.apadrinamientoService.eliminarPadrino(this.padrino.id).subscribe({
    next: () => {
      console.log("Padrino eliminado correctamente");
    localStorage.removeItem('token');
  this.router.navigate(['/home']);
    },
    error: (error) => {
      console.error("Error al eliminar el padrino:", error);
    },
    complete: () => {
      console.log("Proceso de eliminación de padrino completado.");
    }
  });
}

}
