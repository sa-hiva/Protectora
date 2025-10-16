import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ApadrinamientoService } from '../../../core/services/apadrinamiento.service';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-form-datos-padrino',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './form-datos-padrino.component.html',
  styleUrl: './form-datos-padrino.component.scss'
})
export class FormDatosPadrinoComponent {
  @Input() datosPadrinoForm?: FormGroup;
  @Output() datosEnviados = new EventEmitter<void>();
  @Output() padrinoExistente = new EventEmitter<string>();
  @Output() mostrarSelectorAnimal = new EventEmitter<void>();
  emailAComprobar: string = '';
  aliasAComprobar: string = '';

  urlServidorImgs = environment.apiUrl;

  constructor(private readonly apadrinamientoService: ApadrinamientoService, private readonly authService: AuthService) { };

  get avatarSeleccionado() {
    return this.datosPadrinoForm?.get('avatar')?.value;
  }

  ngOnInit(){
    console.log("inicializando form-datos-padrino");
  }

  avatares = [
    { src: 'imgs/avatares/01.png', alt: 'Avatar con la perra oficial de la protectora' },
    { src: 'imgs/avatares/02.png', alt: 'Avatar de gatito sorprendido' },
    { src: 'imgs/avatares/03.png', alt: 'Avatar de chihuahua con papada' },
    { src: 'imgs/avatares/04.png', alt: 'Avatar de gato mágico magiquísimo' },
    { src: 'imgs/avatares/05.png', alt: 'Avatar de perro buena onda' },
    { src: 'imgs/avatares/06.png', alt: 'Avatar gato fancy' },
    { src: 'imgs/avatares/07.png', alt: 'Avatar gato okey' },
    { src: 'imgs/avatares/08.png', alt: 'Avatar perro blanco marrón' },
    { src: 'imgs/avatares/09.png', alt: 'Avatar perro fantasma' },
  ]

  seleccionarAvatar(avatar: string) {
    this.datosPadrinoForm?.patchValue({ avatar });
  }

  errorEmail: string = '';
  errorAlias: string = '';

  enviarDatosPadrino() {

    if (this.datosPadrinoForm) {
      this.datosPadrinoForm.markAllAsTouched();
      this.datosPadrinoForm.updateValueAndValidity();
    }

    if (this.datosPadrinoForm?.valid) {

      const email = this.datosPadrinoForm?.get('email')?.value;
      const alias = this.datosPadrinoForm?.get('alias')?.value;


      this.apadrinamientoService.validarEmailYAlias(email, alias).subscribe({
        next: (data) => {


          this.errorEmail = data.email || '';
          this.errorAlias = data.alias || '';


          const token = localStorage.getItem('token');
          const role = this.authService.getUserRole()?.toUpperCase();

          if (!token && role !== 'PADRINO') {
            console.log('¿Entro a este metodo?');
            if (this.errorEmail) {
              this.padrinoExistente.emit(email);
              console.log("HAY ERROR EMAIL")
              return;
            }

            if (this.errorAlias) {
              return;
            }
          }
          console.log("No debería llegar aquí si hay error de email")
          this.guardarEnLocalStorage();
          this.datosEnviados.emit();
        },
        error: (error) => {
          console.log(error);
        },
        complete: () => {
          console.log('Proceso de validación de email y alias completado.');
        }
      });

    }

  }

  volverAtras() {
    this.mostrarSelectorAnimal.emit();
  }

  guardarEnLocalStorage() {
    localStorage.setItem('email', this.datosPadrinoForm?.get('email')?.value);
    localStorage.setItem('alias', this.datosPadrinoForm?.get('alias')?.value);
    localStorage.setItem('avatar', this.avatarSeleccionado);
    localStorage.setItem('nombre', this.datosPadrinoForm?.get('nombre')?.value);
    localStorage.setItem('apellidos', this.datosPadrinoForm?.get('apellidos')?.value);
    localStorage.setItem('sessionTimestamp', Date.now().toString());
  }

  leerDeLocalStorage(){
    this.datosPadrinoForm?.patchValue({
      email: localStorage.getItem('email') ? localStorage.getItem('email') : '',
      alias: localStorage.getItem('alias') ? localStorage.getItem('alias') : '',
      avatar: localStorage.getItem('avatar') ? localStorage.getItem('avatar') : '',
      nombre: localStorage.getItem('nombre') ? localStorage.getItem('nombre') : '',
      apellidos: localStorage.getItem('apellidos') ? localStorage.getItem('apellidos') : '',
    })
  }

}
