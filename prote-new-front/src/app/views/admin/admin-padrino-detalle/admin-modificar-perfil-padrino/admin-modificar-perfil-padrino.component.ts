import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Padrino } from '../../../../core/models/padrino.model';
import { AbstractControl, FormsModule, NgModel } from '@angular/forms';
import { ApadrinamientoService } from '../../../../core/services/apadrinamiento.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-modificar-perfil-padrino',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-modificar-perfil-padrino.component.html',
  styleUrls: ['./admin-modificar-perfil-padrino.component.scss']
})
export class AdminModificarPerfilPadrinoComponent implements OnInit, OnChanges {

  constructor(private readonly apadrinamientoService: ApadrinamientoService, private readonly router: Router) { }

  @Input() padrino?: Padrino;
  @Output() padrinoModificado = new EventEmitter<Padrino>();

  nombreForm: string = '';
  apellidosForm: string = '';
  emailForm: string = '';
  aliasForm: string = '';
  avatarForm: string = '';

  errorEmail: string = '';
  errorAlias: string = '';

  // Esta propiedad se usará para mostrar el modal de confirmación
  modalConfirmacionVisible: boolean = false;

  @ViewChild('emailRef') emailRef!: NgModel;

  ngOnInit() {
    if (this.padrino) {
      this.preRellenarFormulario();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.preRellenarFormulario();
  }

  preRellenarFormulario() {
    this.nombreForm = this.padrino?.nombre ?? '';
    this.apellidosForm = this.padrino?.apellidos ?? '';
    this.emailForm = this.padrino?.email ?? '';
    this.aliasForm = this.padrino?.alias ?? '';
  }

  validarFormulario(formModificarPerfil: any) {
    if (formModificarPerfil.invalid) {
      Object.values(formModificarPerfil.controls).forEach((control) => {
        (control as AbstractControl).markAsTouched();
      });
    }
  }

  enviarFormulario(formModificarPerfil: any) {
    console.log("Hemos entrado en enviar el formulario");
    this.validarFormulario(formModificarPerfil);
    this.validarEmailYAlias();

    if (this.emailRef.touched && this.emailForm !== this.padrino!.email) {
      console.warn("El email ha sido modificado y necesita verificación adicional.");
      // Aquí podrías agregar lógica extra si es necesario
    } else {
      // En lugar de enviar los datos de inmediato, mostramos el modal de confirmación:
      this.modalConfirmacionVisible = true;
    }
  }

  // Este método valida el email y alias y asigna los errores correspondientes
  validarEmailYAlias() {
    this.apadrinamientoService.validarEmailYAlias(this.emailForm, this.aliasForm).subscribe({
      next: (data) => {
        if (this.emailForm !== this.padrino!.email) {
          this.errorEmail = data.email || '';
        }
        if (this.aliasForm !== this.padrino!.alias) {
          this.errorAlias = data.alias || '';
        }
        // Si existen errores no se procede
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

  confirmarModificacion() {
    this.modalConfirmacionVisible = false;
    this.enviarDatos();
  }

  cancelarModificacion() {
    this.modalConfirmacionVisible = false;
  }

  enviarDatos() {
    const request = {
      nombre: this.nombreForm,
      apellidos: this.apellidosForm,
      email: this.emailForm,
      alias: this.aliasForm,
      avatar: this.padrino!.avatar
    };

    this.apadrinamientoService.modificarPerfilPadrinoAdmin(this.padrino!.id, request).subscribe({
      next: (data) => {
        this.padrino = data;
      this.padrinoModificado.emit(this.padrino);
      this.mostrarModalConfirmacion();
      this.router.navigate(['/admin/admin-padrinos']);
      },
      error: (error) => {
        console.log("Ha habido un error modificando el perfil", error)
      },
      complete: () => {
        console.log("Ya terminaste de modificar el perfil")
      }
    });
  }

  // Modal de confirmación de envío (después de envío, opcional)
  mostrarModalConfirmacion(): void {
    // Esta función es independiente, para mostrar una notificación de éxito.
    // Puedes mantenerla o ajustarla según tu necesidad.
    // Por ejemplo, reiniciar el modal, mostrar un mensaje de éxito, etc.
  }
}
